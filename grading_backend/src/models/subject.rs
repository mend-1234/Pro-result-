use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Subject {
    pub id: Uuid,
    pub name: String,
    pub class_id: Uuid,
    pub school_id: Uuid,
    pub created_at: DateTime<Utc>,
}

impl Subject {
    pub fn new(name: String, class_id: Uuid, school_id: Uuid) -> Self {
        Subject {
            id: Uuid::new_v4(),
            name,
            class_id,
            school_id,
            created_at: Utc::now(),
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateSubjectRequest {
    pub name: String,
    pub class_id: Uuid,
}
