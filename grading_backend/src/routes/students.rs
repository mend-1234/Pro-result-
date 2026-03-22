use std::sync::Arc;

use axum::{extract::{Path, State}, http::StatusCode, Json};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::models::{CreateStudentRequest, Student};
use crate::mock_database::MockDatabase;

#[derive(Debug, Deserialize)]
pub struct UpdateScoresRequest {
    pub term_scores: Vec<i32>,
}

#[derive(Debug, Serialize)]
pub struct StudentResult {
    pub id: Uuid,
    pub name: String,
    pub term_scores: Vec<i32>,
    pub total: i32,
    pub average: f64,
}

/// Get students by class ID (alphabetically sorted)
pub async fn get_students_by_class(
    State(db): State<Arc<MockDatabase>>,
    Path(class_id): Path<Uuid>,
) -> Result<Json<Vec<Student>>, (StatusCode, String)> {
    tracing::info!("GET /students/class/{} - Fetching students for class", class_id);
    
    db.get_students_by_class(class_id)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn create_student(
    State(db): State<Arc<MockDatabase>>,
    Json(payload): Json<CreateStudentRequest>,
) -> Result<(StatusCode, Json<Student>), (StatusCode, String)> {
    tracing::info!("POST /students - Creating new student: {}", payload.name);
    
    // Get class to find school_id
    let class = db.get_class(payload.class_id)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))?
        .ok_or_else(|| (StatusCode::NOT_FOUND, "Class not found".to_string()))?;

    let student = Student::new(payload.name, payload.class_id, class.school_id);

    db.create_student(student.clone())
        .await
        .map(|created| (StatusCode::CREATED, Json(created)))
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}

pub async fn update_scores(
    State(db): State<Arc<MockDatabase>>,
    Path(student_id): Path<Uuid>,
    Json(payload): Json<UpdateScoresRequest>,
) -> Result<Json<Student>, (StatusCode, String)> {
    tracing::info!("PUT /students/{}/scores - Updating scores", student_id);
    
    db.update_scores(student_id, payload.term_scores)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::NOT_FOUND, e))
}

pub async fn get_student_result(
    State(db): State<Arc<MockDatabase>>,
    Path(student_id): Path<Uuid>,
) -> Result<Json<StudentResult>, (StatusCode, String)> {
    tracing::info!("GET /students/{}/result - Fetching student result", student_id);
    
    match db.get_student(student_id).await {
        Ok(Some(student)) => {
            let term_scores = student.term_scores.clone();
            let total: i32 = term_scores.iter().sum();
            let average: f64 = if term_scores.is_empty() {
                0.0
            } else {
                total as f64 / term_scores.len() as f64
            };

            Ok(Json(StudentResult { 
                id: student_id, 
                name: student.name,
                term_scores, 
                total, 
                average 
            }))
        }
        Ok(None) => Err((StatusCode::NOT_FOUND, "Student not found".to_string())),
        Err(e) => Err((StatusCode::INTERNAL_SERVER_ERROR, e)),
    }
}

pub async fn get_student_report(
    State(db): State<Arc<MockDatabase>>,
    Path(student_id): Path<Uuid>,
) -> Result<String, (StatusCode, String)> {
    tracing::info!("GET /students/{}/report/pdf - Generating PDF report", student_id);
    
    match db.get_student(student_id).await {
        Ok(Some(student)) => {
            // Generate a basic text-based report for now
            // TODO: Implement PDF generation
            let report = format!(
                "Student Report\n\
                 Name: {}\n\
                 ID: {}\n\
                 Class ID: {}\n",
                student.name, student.id, student.class_id
            );
            Ok(report)
        }
        Ok(None) => Err((StatusCode::NOT_FOUND, "Student not found".to_string())),
        Err(e) => Err((StatusCode::INTERNAL_SERVER_ERROR, e)),
    }
}

/// Get all students
pub async fn get_students(
    State(db): State<Arc<MockDatabase>>,
) -> Result<Json<Vec<Student>>, (StatusCode, String)> {
    tracing::info!("GET /students - Fetching all students");

    db.get_students()
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e))
}
