use crate::models::Student;
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct GradeReport {
    pub id: uuid::Uuid,
    pub name: String,
    pub scores: Vec<i32>,
    pub average: f64,
    pub grade: String,
}

pub fn generate_report(student: Student) -> GradeReport {
    let average = student.average();
    let grade = student.grade().to_string();
    
    GradeReport {
        id: student.id,
        name: student.name,
        scores: student.term_scores,
        average,
        grade,
    }
}
