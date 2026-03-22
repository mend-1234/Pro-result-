pub mod health;
pub mod students;
pub mod classes;
pub mod subjects;
pub mod scores;
pub mod dashboard;
pub mod grading_config;
pub mod ranking;
pub mod schools;

pub use health::health_check;
pub use dashboard::get_dashboard;
pub use schools::{create_school, get_schools, get_school, delete_school};
pub use grading_config::{get_grading_config, create_grading_config, update_grading_config};
pub use classes::{create_class, get_classes, get_classes_by_school, delete_class};
pub use ranking::{get_class_ranking, get_best_student, get_worst_student};
pub use subjects::{create_subject, get_subjects, get_subjects_by_class, delete_subject};
pub use students::{create_student, get_students, get_students_by_class, get_student_report, get_student_result};
pub use scores::{create_score, get_scores, get_student_scores, get_subject_scores, update_score, delete_score};
