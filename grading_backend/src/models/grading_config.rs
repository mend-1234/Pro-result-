use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

/// Grading configuration for the school
/// Defines the maximum scores for each assessment type
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GradingConfig {
    pub id: Uuid,
    pub school_id: Uuid,
    pub test1_max: i32,
    pub test2_max: i32,
    pub exam_max: i32,
    pub total_max: i32,
    pub created_at: DateTime<Utc>,
}

impl GradingConfig {
    /// Create a new grading configuration
    pub fn new(school_id: Uuid, test1_max: i32, test2_max: i32, exam_max: i32) -> Self {
        let total_max = test1_max + test2_max + exam_max;
        GradingConfig {
            id: Uuid::new_v4(),
            school_id,
            test1_max,
            test2_max,
            exam_max,
            total_max,
            created_at: Utc::now(),
        }
    }

    /// Validate score against configuration
    pub fn validate_score(&self, test1: i32, test2: i32, exam: i32) -> Result<(), String> {
        if test1 < 0 || test1 > self.test1_max {
            return Err(format!("Test 1 score must be between 0 and {}", self.test1_max));
        }
        if test2 < 0 || test2 > self.test2_max {
            return Err(format!("Test 2 score must be between 0 and {}", self.test2_max));
        }
        if exam < 0 || exam > self.exam_max {
            return Err(format!("Exam score must be between 0 and {}", self.exam_max));
        }
        Ok(())
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateGradingConfigRequest {
    pub school_id: Uuid,
    pub test1_max: i32,
    pub test2_max: i32,
    pub exam_max: i32,
}

#[derive(Debug, Deserialize)]
pub struct UpdateGradingConfigRequest {
    pub test1_max: Option<i32>,
    pub test2_max: Option<i32>,
    pub exam_max: Option<i32>,
}
