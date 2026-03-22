use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use uuid::Uuid;
use std::sync::Arc;
use serde::Serialize;

use crate::mock_database::MockDatabase;

#[derive(Debug, Serialize, Clone)]
pub struct StudentRanking {
    pub position: usize,
    pub student_id: Uuid,
    pub student_name: String,
    pub average_score: f64,
}

#[derive(Debug, Serialize)]
pub struct ClassRankingResponse {
    pub class_id: Uuid,
    pub total_students: usize,
    pub class_average: f64,
    pub rankings: Vec<StudentRanking>,
}

/// Get class ranking (students ranked by average score)
pub async fn get_class_ranking(
    State(db): State<Arc<MockDatabase>>,
    Path(class_id): Path<Uuid>,
) -> Result<Json<ClassRankingResponse>, StatusCode> {
    // Get the ranked students
    let student_rankings = match db.get_class_ranking(class_id).await {
        Ok(rankings) => rankings,
        Err(_) => return Err(StatusCode::INTERNAL_SERVER_ERROR),
    };

    // Get class average
    let class_average = match db.get_class_average(class_id).await {
        Ok(avg) => avg,
        Err(_) => 0.0,
    };

    // Convert to response format
    let rankings: Vec<StudentRanking> = student_rankings
        .iter()
        .enumerate()
        .map(|(idx, (student_id, student_name, average))| StudentRanking {
            position: idx + 1,
            student_id: *student_id,
            student_name: student_name.clone(),
            average_score: *average,
        })
        .collect();

    Ok(Json(ClassRankingResponse {
        class_id,
        total_students: rankings.len(),
        class_average,
        rankings,
    }))
}

/// Get best student in a class
pub async fn get_best_student(
    State(db): State<Arc<MockDatabase>>,
    Path(class_id): Path<Uuid>,
) -> Result<Json<StudentRanking>, StatusCode> {
    let rankings = match db.get_class_ranking(class_id).await {
        Ok(r) => r,
        Err(_) => return Err(StatusCode::INTERNAL_SERVER_ERROR),
    };

    if rankings.is_empty() {
        return Err(StatusCode::NOT_FOUND);
    }

    let (student_id, student_name, average) = &rankings[0];
    Ok(Json(StudentRanking {
        position: 1,
        student_id: *student_id,
        student_name: student_name.clone(),
        average_score: *average,
    }))
}

/// Get worst student in a class
pub async fn get_worst_student(
    State(db): State<Arc<MockDatabase>>,
    Path(class_id): Path<Uuid>,
) -> Result<Json<StudentRanking>, StatusCode> {
    let rankings = match db.get_class_ranking(class_id).await {
        Ok(r) => r,
        Err(_) => return Err(StatusCode::INTERNAL_SERVER_ERROR),
    };

    if rankings.is_empty() {
        return Err(StatusCode::NOT_FOUND);
    }

    let (student_id, student_name, average) = &rankings[rankings.len() - 1];
    Ok(Json(StudentRanking {
        position: rankings.len(),
        student_id: *student_id,
        student_name: student_name.clone(),
        average_score: *average,
    }))
}
