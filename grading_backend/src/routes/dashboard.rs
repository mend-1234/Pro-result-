use std::sync::Arc;
use axum::{extract::State, http::StatusCode, Json};
use serde::Serialize;
use serde_json::json;

use crate::mock_database::MockDatabase;

#[derive(Debug, Serialize)]
pub struct DashboardStats {
    pub total_students: usize,
    pub total_classes: usize,
    pub total_schools: usize,
    pub system_average: f64,
    pub best_performing_student: Option<String>,
    pub worst_performing_student: Option<String>,
}

pub async fn get_dashboard(
    State(db): State<Arc<MockDatabase>>,
) -> Result<Json<DashboardStats>, (StatusCode, String)> {
    tracing::info!("GET /dashboard - Calculating dashboard statistics");

    // Get counts
    let total_students = db.student_count()
        .await
        .unwrap_or(0);
    
    let total_classes = db.class_count()
        .await
        .unwrap_or(0);
    
    let schools = db.get_schools()
        .await
        .unwrap_or_default();
    let total_schools = schools.len();

    // Calculate average score
    let scores = db.get_scores()
        .await
        .unwrap_or_default();
    
    let system_average = if !scores.is_empty() {
        let total: i32 = scores.iter().map(|s| s.total).sum();
        total as f64 / scores.len() as f64
    } else {
        0.0
    };

    // Get best and worst overall
    let students = db.get_students()
        .await
        .unwrap_or_default();

    let (best_performing_student, worst_performing_student) = if !students.is_empty() {
        let mut student_averages: Vec<(String, f64)> = Vec::new();
        
        for student in &students {
            let student_scores: Vec<_> = scores.iter()
                .filter(|s| s.student_id == student.id)
                .collect();
            
            let avg = if !student_scores.is_empty() {
                let total: i32 = student_scores.iter().map(|s| s.total).sum();
                total as f64 / student_scores.len() as f64
            } else {
                0.0
            };
            
            student_averages.push((student.name.clone(), avg));
        }
        
        student_averages.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap_or(std::cmp::Ordering::Equal));
        
        let best = student_averages.first().map(|(name, _)| name.clone());
        let worst = student_averages.last().map(|(name, _)| name.clone());
        
        (best, worst)
    } else {
        (None, None)
    };

    Ok(Json(DashboardStats {
        total_students,
        total_classes,
        total_schools,
        system_average,
        best_performing_student,
        worst_performing_student,
    }))
}

pub async fn get_dashboard_statistics() -> Json<serde_json::Value> {
    Json(json!({
        "total_students": 120,
        "active_classes": 5,
        "overall_average_score": 75.4,
        "best_performing_student": "John Doe",
        "worst_performing_student": "Jane Smith"
    }))
}
