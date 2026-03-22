use crate::mock_database::MockDatabase;
use uuid::Uuid;
use serde::Serialize;
use std::collections::HashMap;

#[derive(Debug, Serialize)]
pub struct DashboardStats {
    pub total_students: usize,
    pub total_subjects: usize,
    pub best_performing_student: Option<StudentPerformance>,
    pub worst_performing_student: Option<StudentPerformance>,
    pub class_averages: Vec<ClassAverage>,
}

#[derive(Debug, Serialize, Clone)]
pub struct StudentPerformance {
    pub student_id: Uuid,
    pub student_name: String,
    pub average_score: f64,
    pub grade: String,
}

#[derive(Debug, Serialize)]
pub struct ClassAverage {
    pub class_id: Uuid,
    pub class_name: String,
    pub average_score: f64,
    pub total_students: usize,
}

pub async fn calculate_dashboard_stats(db: &MockDatabase) -> Result<DashboardStats, String> {
    // Get all data
    let students = db.get_students().await?;
    let scores = db.get_scores().await?;
    let subjects = db.get_subjects().await?;
    let classes = db.get_classes().await?;

    // Calculate student averages
    let mut student_averages: HashMap<Uuid, (String, Vec<i32>)> = HashMap::new();

    for student in &students {
        student_averages.insert(student.id, (student.name.clone(), Vec::new()));
    }

    // Map scores to students
    for score in &scores {
        if let Some((_, scores_list)) = student_averages.get_mut(&score.student_id) {
            scores_list.push(score.total);
        }
    }

    // Calculate averages and find best/worst
    let mut student_performances: Vec<StudentPerformance> = Vec::new();

    for (student_id, (student_name, scores_list)) in student_averages {
        if !scores_list.is_empty() {
            let avg = scores_list.iter().sum::<i32>() as f64 / scores_list.len() as f64;
            let grade = determine_grade(avg as i32);
            student_performances.push(StudentPerformance {
                student_id,
                student_name,
                average_score: avg,
                grade,
            });
        }
    }

    // Sort by average score
    student_performances.sort_by(|a, b| b.average_score.partial_cmp(&a.average_score).unwrap());

    let best_performing = student_performances.first().cloned();
    let worst_performing = student_performances.last().cloned();

    // Calculate class averages
    let mut class_stats: HashMap<Uuid, (String, Vec<f64>)> = HashMap::new();

    for class in &classes {
        class_stats.insert(class.id, (class.name.clone(), Vec::new()));
    }

    for student in &students {
        if let Some((_, avg_scores)) = class_stats.get_mut(&student.class_id) {
            let student_avg = student_performances
                .iter()
                .find(|p| p.student_id == student.id)
                .map(|p| p.average_score)
                .unwrap_or(0.0);
            avg_scores.push(student_avg);
        }
    }

    let mut class_averages: Vec<ClassAverage> = class_stats
        .into_iter()
        .map(|(class_id, (class_name, avg_scores))| {
            let avg = if avg_scores.is_empty() {
                0.0
            } else {
                avg_scores.iter().sum::<f64>() / avg_scores.len() as f64
            };
            ClassAverage {
                class_id,
                class_name,
                average_score: avg,
                total_students: avg_scores.len(),
            }
        })
        .collect();

    class_averages.sort_by(|a, b| b.average_score.partial_cmp(&a.average_score).unwrap());

    Ok(DashboardStats {
        total_students: students.len(),
        total_subjects: subjects.len(),
        best_performing_student: best_performing,
        worst_performing_student: worst_performing,
        class_averages,
    })
}

fn determine_grade(total: i32) -> String {
    match total {
        90..=100 => "A+".to_string(),
        80..=89 => "A".to_string(),
        70..=79 => "B".to_string(),
        60..=69 => "C".to_string(),
        50..=59 => "D".to_string(),
        _ => "F".to_string(),
    }
}
