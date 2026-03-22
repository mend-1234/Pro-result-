use std::sync::Arc;
use axum::{extract::{Path, State}, http::StatusCode, Json};
use uuid::Uuid;

use crate::models::{Class, CreateClassRequest};
use crate::mock_database::MockDatabase;

/// Get classes by school ID
pub async fn get_classes_by_school(
    State(db): State<Arc<MockDatabase>>,
    Path(school_id): Path<Uuid>,
) -> Result<Json<Vec<Class>>, (StatusCode, String)> {
    tracing::info!("GET /classes/school/{} - Fetching classes for school", school_id);
    
    db.get_classes_by_school(school_id)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn create_class(
    State(db): State<Arc<MockDatabase>>,
    Json(payload): Json<CreateClassRequest>,
) -> Result<(StatusCode, Json<Class>), (StatusCode, String)> {
    tracing::info!("POST /classes - Creating new class: {}", payload.name);

    let class = Class::new(payload.name, payload.school_id);

    db.create_class(class.clone())
        .await
        .map(|created| (StatusCode::CREATED, Json(created)))
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn delete_class(
    State(db): State<Arc<MockDatabase>>,
    Path(class_id): Path<Uuid>,
) -> Result<StatusCode, (StatusCode, String)> {
    tracing::info!("DELETE /classes/{} - Deleting class", class_id);

    match db.delete_class(class_id).await {
        Ok(true) => Ok(StatusCode::NO_CONTENT),
        Ok(false) => Err((StatusCode::NOT_FOUND, "Class not found".to_string())),
        Err(e) => Err((StatusCode::INTERNAL_SERVER_ERROR, e)),
    }
}

/// Get all classes
pub async fn get_classes(
    State(db): State<Arc<MockDatabase>>,
) -> Result<Json<Vec<Class>>, (StatusCode, String)> {
    tracing::info!("GET /classes - Fetching all classes");

    db.get_classes()
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}
