use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use uuid::Uuid;
use std::sync::Arc;

use crate::models::{School, CreateSchoolRequest};
use crate::mock_database::MockDatabase;

/// Create a new school
pub async fn create_school(
    State(db): State<Arc<MockDatabase>>,
    Json(payload): Json<CreateSchoolRequest>,
) -> (StatusCode, Json<School>) {
    let school = School::new(payload.name, payload.address, payload.phone, payload.email);
    match db.create_school(school.clone()).await {
        Ok(s) => (StatusCode::CREATED, Json(s)),
        Err(_) => (StatusCode::INTERNAL_SERVER_ERROR, Json(school)),
    }
}

/// Get all schools
pub async fn get_schools(
    State(db): State<Arc<MockDatabase>>,
) -> (StatusCode, Json<Vec<School>>) {
    match db.get_schools().await {
        Ok(schools) => (StatusCode::OK, Json(schools)),
        Err(_) => (StatusCode::INTERNAL_SERVER_ERROR, Json(vec![])),
    }
}

/// Get a specific school by ID
pub async fn get_school(
    State(db): State<Arc<MockDatabase>>,
    Path(school_id): Path<Uuid>,
) -> Result<Json<School>, StatusCode> {
    match db.get_school(school_id).await {
        Ok(Some(school)) => Ok(Json(school)),
        Ok(None) => Err(StatusCode::NOT_FOUND),
        Err(_) => Err(StatusCode::INTERNAL_SERVER_ERROR),
    }
}

/// Delete a school
pub async fn delete_school(
    State(db): State<Arc<MockDatabase>>,
    Path(school_id): Path<Uuid>,
) -> StatusCode {
    match db.delete_school(school_id).await {
        Ok(true) => StatusCode::NO_CONTENT,
        Ok(false) => StatusCode::NOT_FOUND,
        Err(_) => StatusCode::INTERNAL_SERVER_ERROR,
    }
}
