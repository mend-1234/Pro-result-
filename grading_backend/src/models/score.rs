use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Score {
    pub id: Uuid,
    pub student_id: Uuid,
    pub subject_id: Uuid,
    pub class_id: Uuid,
    pub school_id: Uuid,
    pub first_test: i32,
    pub second_test: i32,
    pub exam: i32,
    pub total: i32,
    pub created_at: DateTime<Utc>,
}

impl Score {
    pub fn new(student_id: Uuid, subject_id: Uuid, class_id: Uuid, school_id: Uuid, first_test: i32, second_test: i32, exam: i32) -> Self {
        let total = first_test + second_test + exam;
        Score {
            id: Uuid::new_v4(),
            student_id,
            subject_id,
            class_id,
            school_id,
            first_test,
            second_test,
            exam,
            total,
            created_at: Utc::now(),
        }
    }

    pub fn calculate_total(first_test: i32, second_test: i32, exam: i32) -> i32 {
        first_test + second_test + exam
    }

    pub fn grade(&self) -> &'static str {
        match self.total {
            70..=100 => "A",
            60..=69 => "B",
            50..=59 => "C",
            45..=49 => "D",
            _ => "F",
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateScoreRequest {
    pub student_id: Uuid,
    pub subject_id: Uuid,
    pub first_test: i32,
    pub second_test: i32,
    pub exam: i32,
}

#[derive(Debug, Deserialize)]
pub struct UpdateScoreRequest {
    pub first_test: Option<i32>,
    pub second_test: Option<i32>,
    pub exam: Option<i32>,
}

#[derive(Debug, Serialize)]
pub struct StudentSubjectScore {
    pub student_id: Uuid,
    pub subject_name: String,
    pub first_test: i32,
    pub second_test: i32,
    pub exam: i32,
    pub total: i32,
    pub grade: String,
}

#[derive(Debug, Serialize)]
pub struct StudentResult {
    pub student_id: Uuid,
    pub student_name: String,
    pub class_id: Uuid,
    pub subjects: Vec<StudentSubjectScore>,
    pub average_score: f64,
    pub class_position: usize,
}

#[derive(Debug, Serialize)]
pub struct ClassRanking {
    pub position: usize,
    pub student_id: Uuid,
    pub student_name: String,
    pub average_score: f64,
}
