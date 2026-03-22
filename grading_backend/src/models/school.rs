use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct School {
    pub id: Uuid,
    pub name: String,
    pub address: String,
    pub phone: String,
    pub email: String,
    pub created_at: DateTime<Utc>,
}

impl School {
    pub fn new(name: String, address: String, phone: String, email: String) -> Self {
        School {
            id: Uuid::new_v4(),
            name,
            address,
            phone,
            email,
            created_at: Utc::now(),
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateSchoolRequest {
    pub name: String,
    pub address: String,
    pub phone: String,
    pub email: String,
}
