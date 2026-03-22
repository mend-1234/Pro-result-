pub mod student;
pub mod class;
pub mod subject;
pub mod score;
pub mod grading_config;
pub mod school;

pub use student::{Student, CreateStudentRequest};
pub use class::{Class, CreateClassRequest};
pub use subject::{Subject, CreateSubjectRequest};
pub use score::{Score, CreateScoreRequest, UpdateScoreRequest};
pub use grading_config::{GradingConfig, CreateGradingConfigRequest, UpdateGradingConfigRequest};
pub use school::{School, CreateSchoolRequest};
