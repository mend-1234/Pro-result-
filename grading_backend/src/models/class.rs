use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Class {
    pub id: Uuid,
    pub name: String,
    pub school_id: Uuid,
    pub created_at: DateTime<Utc>,
}

impl Class {
    pub fn new(name: String, school_id: Uuid) -> Self {
        Class {
            id: Uuid::new_v4(),
            name,
            school_id,
            created_at: Utc::now(),
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateClassRequest {
    pub name: String,
    pub school_id: Uuid,
}
