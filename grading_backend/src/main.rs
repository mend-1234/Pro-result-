mod models;
mod database;
mod mock_database;
mod routes;
mod auth;
mod services;
mod pdf_generation;
mod dashboard_statistics;

use axum::{
    routing::{delete, get, post, put},
    Router,
};
use std::sync::Arc;
use tower_http::cors::CorsLayer;

#[tokio::main]
async fn main() {
    // Load environment variables from .env file
    dotenv::dotenv().ok();

    // Initialize tracing
    tracing_subscriber::fmt::init();

    // FOR DEVELOPMENT: Use MockDatabase instead of PostgreSQL
    // Comment this out and uncomment the database::connect_to_database() below to use real database
    let pool = mock_database::MockDatabase::new();
    tracing::info!("✓ Using in-memory MockDatabase for development");

    // FOR PRODUCTION: Connect to real database
    // Uncomment this and comment out the MockDatabase above
    /*
    let pool = match database::connect_to_database().await {
        Ok(p) => {
            tracing::info!("✓ Database connection successful");
            p
        }
        Err(e) => {
            tracing::error!("✗ Database connection failed: {}", e);
            std::process::exit(1);
        }
    };
    */

    // Build router with routes
    let app = Router::new()
        .route("/health", get(routes::health_check))
        .route("/dashboard", get(routes::get_dashboard))
        // Schools endpoint
        .nest(
            "/schools",
            Router::new()
                .route("/", post(routes::create_school))
                .route("/", get(routes::get_schools))
                .route("/:school_id", axum::routing::get(routes::get_school))
                .route("/:school_id", delete(routes::delete_school)),
        )
        // Grading config endpoint
        .nest(
            "/grading",
            Router::new()
                .route("/config", get(routes::get_grading_config))
                .route("/config", post(routes::create_grading_config))
                .route("/config/:config_id", put(routes::update_grading_config)),
        )
        // Classes endpoint with nested subjects, ranking, and school filter
        .nest(
            "/classes",
            Router::new()
                .route("/", get(routes::get_classes).post(routes::create_class))
                .route("/school/:school_id", get(routes::get_classes_by_school))
                .nest(
                    "/:class_id",
                    Router::new()
                        .route("/", delete(routes::delete_class))
                        .route("/ranking", get(routes::get_class_ranking))
                        .route("/best-student", get(routes::get_best_student))
                        .route("/worst-student", get(routes::get_worst_student))
                        .nest(
                            "/subjects",
                            Router::new()
                                .route("/", post(routes::create_subject).get(routes::get_subjects_by_class))
                                .route("/:subject_id", delete(routes::delete_subject)),
                        ),
                ),
        )
        // Students endpoint with nested scores
        .nest(
            "/students",
            Router::new()
                .route("/", post(routes::create_student).get(routes::get_students))
                .route("/class/:class_id", get(routes::get_students_by_class))
                .nest(
                    "/:student_id",
                    Router::new()
                        .route("/report/pdf", axum::routing::get(routes::get_student_report))
                        .route("/result", get(routes::get_student_result))
                        .nest(
                            "/scores",
                            Router::new()
                                .route("/", post(routes::create_score).get(routes::get_student_scores).put(routes::update_score))
                                .route("/:score_id", put(routes::update_score).delete(routes::delete_score)),
                        ),
                ),
        )
        // Scores endpoint for direct access (GET and POST)
        .nest(
            "/scores",
            Router::new()
                .route("/", get(routes::get_scores).post(routes::create_score))
                .route("/student/:student_id", get(routes::get_student_scores))
                .route("/subject/:subject_id", get(routes::get_subject_scores)),
        )
        // Subjects endpoint for direct access (GET and POST)
        .nest(
            "/subjects",
            Router::new()
                .route("/", get(routes::get_subjects).post(routes::create_subject))
                .route("/class/:class_id", get(routes::get_subjects_by_class)),
        )
        // Ranking endpoints
        .nest(
            "/ranking",
            Router::new()
                .route("/class/:class_id", get(routes::get_class_ranking))
                .route("/class/:class_id/best", get(routes::get_best_student))
                .route("/class/:class_id/worst", get(routes::get_worst_student)),
        )
        .layer(CorsLayer::permissive())
        .with_state(Arc::new(pool));

    // Create listener
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000")
        .await
        .expect("Failed to bind to port 3000");

    tracing::info!("🚀 Server running on http://127.0.0.1:3000");

    // Run server
    axum::serve(listener, app)
        .await
        .expect("Server error");
}
