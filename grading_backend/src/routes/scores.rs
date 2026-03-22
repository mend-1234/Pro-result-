use std::sync::Arc;
use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use uuid::Uuid;

use crate::models::{Score, CreateScoreRequest, UpdateScoreRequest};
use crate::mock_database::MockDatabase;

/// Get all scores
pub async fn get_scores(
    State(db): State<Arc<MockDatabase>>,
) -> Result<Json<Vec<Score>>, (StatusCode, String)> {
    tracing::info!("GET /scores - Fetching all scores");

    db.get_scores()
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn create_score(
    State(db): State<Arc<MockDatabase>>,
    Json(payload): Json<CreateScoreRequest>,
) -> Result<(StatusCode, Json<Score>), (StatusCode, String)> {
    tracing::info!(
        "POST /scores - Creating score for student {} in subject {}",
        payload.student_id,
        payload.subject_id
    );

    // Get student to find class_id and school_id
    let student = db.get_student(payload.student_id)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))?
        .ok_or_else(|| (StatusCode::NOT_FOUND, "Student not found".to_string()))?;

    // Create score with class_id and school_id
    let score = Score::new(
        payload.student_id,
        payload.subject_id,
        student.class_id,
        student.school_id,
        payload.first_test,
        payload.second_test,
        payload.exam,
    );

    db.create_score(score.clone())
        .await
        .map(|created| (StatusCode::CREATED, Json(created)))
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn get_student_scores(
    State(db): State<Arc<MockDatabase>>,
    Path(student_id): Path<Uuid>,
) -> Result<Json<Vec<Score>>, (StatusCode, String)> {
    tracing::info!("GET /scores/student/{} - Fetching student scores", student_id);

    db.get_student_scores(student_id)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn get_subject_scores(
    State(db): State<Arc<MockDatabase>>,
    Path(subject_id): Path<Uuid>,
) -> Result<Json<Vec<Score>>, (StatusCode, String)> {
    tracing::info!("GET /scores/subject/{} - Fetching subject scores", subject_id);

    db.get_subject_scores(subject_id)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn update_score(
    State(db): State<Arc<MockDatabase>>,
    Path(score_id): Path<Uuid>,
    Json(payload): Json<UpdateScoreRequest>,
) -> Result<Json<Score>, (StatusCode, String)> {
    tracing::info!("PUT /scores/{} - Updating score", score_id);

    db.update_score(score_id, payload.first_test, payload.second_test, payload.exam)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::NOT_FOUND, e))
}

pub async fn delete_score(
    State(db): State<Arc<MockDatabase>>,
    Path(score_id): Path<Uuid>,
) -> Result<StatusCode, (StatusCode, String)> {
    tracing::info!("DELETE /scores/{} - Deleting score", score_id);

    match db.delete_score(score_id).await {
        Ok(true) => Ok(StatusCode::NO_CONTENT),
        Ok(false) => Err((StatusCode::NOT_FOUND, "Score not found".to_string())),
        Err(e) => Err((StatusCode::INTERNAL_SERVER_ERROR, e)),
    }
}
