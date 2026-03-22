use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Student {
    pub id: Uuid,
    pub name: String,
    pub class_id: Uuid,
    pub school_id: Uuid,
    pub created_at: DateTime<Utc>,
    pub term_scores: Vec<i32>,
}

impl Student {
    pub fn new(name: String, class_id: Uuid, school_id: Uuid) -> Self {
        Student {
            id: Uuid::new_v4(),
            name,
            class_id,
            school_id,
            created_at: Utc::now(),
            term_scores: Vec::new(),
        }
    }

    pub fn average(&self) -> f64 {
        if self.term_scores.is_empty() {
            0.0
        } else {
            let sum: i32 = self.term_scores.iter().sum();
            sum as f64 / self.term_scores.len() as f64
        }
    }

    pub fn grade(&self) -> &'static str {
        let avg = self.average();
        match avg as i32 {
            70..=100 => "A",
            60..=69 => "B",
            50..=59 => "C",
            45..=49 => "D",
            _ => "F",
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateStudentRequest {
    pub name: String,
    pub class_id: Uuid,
}
