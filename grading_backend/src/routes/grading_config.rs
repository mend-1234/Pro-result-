use std::sync::Arc;
use axum::{extract::{Path, State, Query}, http::StatusCode, Json};
use serde::Deserialize;
use uuid::Uuid;

use crate::models::{GradingConfig, CreateGradingConfigRequest, UpdateGradingConfigRequest};
use crate::mock_database::MockDatabase;

#[derive(Debug, Deserialize)]
pub struct SchoolQuery {
    pub school_id: Uuid,
}

/// Get grading configuration for a school
pub async fn get_grading_config(
    State(db): State<Arc<MockDatabase>>,
    Query(query): Query<SchoolQuery>,
) -> Result<Json<GradingConfig>, (StatusCode, String)> {
    tracing::info!("GET /grading/config?school_id={} - Fetching grading configuration", query.school_id);

    db.get_grading_config(query.school_id)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::NOT_FOUND, e))
}

/// Create grading configuration for a school
pub async fn create_grading_config(
    State(db): State<Arc<MockDatabase>>,
    Json(payload): Json<CreateGradingConfigRequest>,
) -> Result<(StatusCode, Json<GradingConfig>), (StatusCode, String)> {
    tracing::info!(
        "POST /grading/config - Creating grading configuration for school {}: test1={}, test2={}, exam={}",
        payload.school_id,
        payload.test1_max,
        payload.test2_max,
        payload.exam_max
    );

    // Validate positive values
    if payload.test1_max <= 0 || payload.test2_max <= 0 || payload.exam_max <= 0 {
        return Err((
            StatusCode::BAD_REQUEST,
            "All score maximums must be positive".to_string(),
        ));
    }

    // Verify school exists
    match db.get_school(payload.school_id).await {
        Ok(Some(_)) => {},
        Ok(None) => return Err((StatusCode::NOT_FOUND, "School not found".to_string())),
        Err(e) => return Err((StatusCode::INTERNAL_SERVER_ERROR, e)),
    }

    let config = GradingConfig::new(payload.school_id, payload.test1_max, payload.test2_max, payload.exam_max);

    db.create_grading_config(config.clone())
        .await
        .map(|created| (StatusCode::CREATED, Json(created)))
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

/// Update grading configuration for a school
pub async fn update_grading_config(
    State(db): State<Arc<MockDatabase>>,
    Path(school_id): Path<Uuid>,
    Json(payload): Json<UpdateGradingConfigRequest>,
) -> Result<Json<GradingConfig>, (StatusCode, String)> {
    tracing::info!(
        "PUT /grading/config/{} - Updating grading configuration for school",
        school_id
    );

    db.update_grading_config(school_id, payload)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::NOT_FOUND, e))
}
