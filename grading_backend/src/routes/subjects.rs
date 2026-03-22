use std::sync::Arc;
use axum::{extract::{Path, State}, http::StatusCode, Json};
use uuid::Uuid;

use crate::models::{Subject, CreateSubjectRequest};
use crate::mock_database::MockDatabase;

/// Get all subjects
pub async fn get_subjects(
    State(db): State<Arc<MockDatabase>>,
) -> Result<Json<Vec<Subject>>, (StatusCode, String)> {
    tracing::info!("GET /subjects - Fetching all subjects");

    db.get_subjects()
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

// Ensure the create_subject function is public
pub async fn create_subject(
    State(db): State<Arc<MockDatabase>>,
    Json(payload): Json<CreateSubjectRequest>,
) -> Result<(StatusCode, Json<Subject>), (StatusCode, String)> {
    tracing::info!(
        "POST /subjects - Creating new subject: {} for class {}",
        payload.name,
        payload.class_id
    );

    // Get class to find school_id
    let class = db.get_class(payload.class_id)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))?
        .ok_or_else(|| (StatusCode::NOT_FOUND, "Class not found".to_string()))?;

    let subject = Subject::new(payload.name, payload.class_id, class.school_id);

    db.create_subject(subject.clone())
        .await
        .map(|created| (StatusCode::CREATED, Json(created)))
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn get_subjects_by_class(
    State(db): State<Arc<MockDatabase>>,
    Path(class_id): Path<Uuid>,
) -> Result<Json<Vec<Subject>>, (StatusCode, String)> {
    tracing::info!("GET /subjects/{} - Fetching subjects for class", class_id);

    db.get_subjects_by_class(class_id)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn delete_subject(
    State(db): State<Arc<MockDatabase>>,
    Path(subject_id): Path<Uuid>,
) -> Result<StatusCode, (StatusCode, String)> {
    tracing::info!("DELETE /subjects/{} - Deleting subject", subject_id);

    match db.delete_subject(subject_id).await {
        Ok(true) => Ok(StatusCode::NO_CONTENT),
        Ok(false) => Err((StatusCode::NOT_FOUND, "Subject not found".to_string())),
        Err(e) => Err((StatusCode::INTERNAL_SERVER_ERROR, e)),
    }
}
