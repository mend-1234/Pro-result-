use serde::Serialize;
use uuid::Uuid;
use std::collections::HashMap;

/// Student ranking information
#[derive(Debug, Serialize, Clone)]
pub struct StudentRanking {
    pub student_id: Uuid,
    pub student_name: String,
    pub average_score: f64,
    pub position: usize,
}

/// Calculate class ranking based on student averages
pub fn calculate_class_ranking(
    students: &[(Uuid, String)],
    student_scores: &HashMap<Uuid, Vec<i32>>,
) -> Vec<StudentRanking> {
    let mut rankings: Vec<(Uuid, String, f64)> = students
        .iter()
        .map(|(student_id, student_name)| {
            let average = student_scores
                .get(student_id)
                .map(|scores| {
                    if scores.is_empty() {
                        0.0
                    } else {
                        scores.iter().sum::<i32>() as f64 / scores.len() as f64
                    }
                })
                .unwrap_or(0.0);

            (*student_id, student_name.clone(), average)
        })
        .collect();

    // Sort by average score (highest first)
    rankings.sort_by(|a, b| b.2.partial_cmp(&a.2).unwrap_or(std::cmp::Ordering::Equal));

    // Create ranking with positions
    rankings
        .iter()
        .enumerate()
        .map(|(index, (student_id, student_name, average))| StudentRanking {
            student_id: *student_id,
            student_name: student_name.clone(),
            average_score: average.round() as f64 / 1.0,
            position: index + 1,
        })
        .collect()
}

/// Get position label (1st, 2nd, 3rd, etc.)
pub fn get_position_label(position: usize) -> String {
    match position {
        1 => "1st".to_string(),
        2 => "2nd".to_string(),
        3 => "3rd".to_string(),
        _ => format!("{}th", position),
    }
}
