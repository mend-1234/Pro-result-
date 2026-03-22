use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;
use uuid::Uuid;

use crate::models::{Student, Class, Subject, Score, GradingConfig, UpdateGradingConfigRequest, School};

/// Thread-safe in-memory database using HashMap
#[derive(Clone)]
pub struct MockDatabase {
    schools: Arc<Mutex<HashMap<Uuid, School>>>,
    students: Arc<Mutex<HashMap<Uuid, Student>>>,
    classes: Arc<Mutex<HashMap<Uuid, Class>>>,
    subjects: Arc<Mutex<HashMap<Uuid, Subject>>>,
    scores: Arc<Mutex<HashMap<Uuid, Score>>>,
    grading_configs: Arc<Mutex<HashMap<Uuid, GradingConfig>>>,
}

impl MockDatabase {
    /// Create a new mock database
    pub fn new() -> Self {
        MockDatabase {
            schools: Arc::new(Mutex::new(HashMap::new())),
            students: Arc::new(Mutex::new(HashMap::new())),
            classes: Arc::new(Mutex::new(HashMap::new())),
            subjects: Arc::new(Mutex::new(HashMap::new())),
            scores: Arc::new(Mutex::new(HashMap::new())),
            grading_configs: Arc::new(Mutex::new(HashMap::new())),
        }
    }

    // ========== SCHOOL OPERATIONS ==========

    /// Create a new school
    pub async fn create_school(&self, school: School) -> Result<School, String> {
        let mut db = self.schools.lock().await;
        db.insert(school.id, school.clone());
        tracing::info!("✓ Created school: {} (ID: {})", school.name, school.id);
        Ok(school)
    }

    /// Get all schools
    pub async fn get_schools(&self) -> Result<Vec<School>, String> {
        let db = self.schools.lock().await;
        let mut schools: Vec<School> = db.values().cloned().collect();
        schools.sort_by(|a, b| b.created_at.cmp(&a.created_at));
        tracing::info!("✓ Retrieved {} schools", schools.len());
        Ok(schools)
    }

    /// Get a single school by ID
    pub async fn get_school(&self, id: Uuid) -> Result<Option<School>, String> {
        let db = self.schools.lock().await;
        let result = db.get(&id).cloned();
        if result.is_some() {
            tracing::info!("✓ Retrieved school (ID: {})", id);
        } else {
            tracing::warn!("✗ School not found (ID: {})", id);
        }
        Ok(result)
    }

    /// Delete a school
    pub async fn delete_school(&self, id: Uuid) -> Result<bool, String> {
        let mut db = self.schools.lock().await;
        let deleted = db.remove(&id).is_some();
        if deleted {
            tracing::info!("✓ Deleted school (ID: {})", id);
        } else {
            tracing::warn!("✗ Failed to delete - School not found (ID: {})", id);
        }
        Ok(deleted)
    }

    // ========== STUDENT OPERATIONS ==========

    // ========== STUDENT OPERATIONS ==========

    /// Create a new student
    pub async fn create_student(&self, student: Student) -> Result<Student, String> {
        let mut db = self.students.lock().await;
        db.insert(student.id, student.clone());
        tracing::info!("✓ Created student: {} (ID: {})", student.name, student.id);
        Ok(student)
    }

    /// Get all students
    pub async fn get_students(&self) -> Result<Vec<Student>, String> {
        let db = self.students.lock().await;
        let mut students: Vec<Student> = db.values().cloned().collect();
        students.sort_by(|a, b| a.name.cmp(&b.name));
        tracing::info!("✓ Retrieved {} students", students.len());
        Ok(students)
    }

    /// Get students by class (alphabetically sorted)
    pub async fn get_students_by_class(&self, class_id: Uuid) -> Result<Vec<Student>, String> {
        let db = self.students.lock().await;
        let mut students: Vec<Student> = db
            .values()
            .filter(|s| s.class_id == class_id)
            .cloned()
            .collect();
        students.sort_by(|a, b| a.name.cmp(&b.name));
        tracing::info!("✓ Retrieved {} students for class {}", students.len(), class_id);
        Ok(students)
    }

    /// Get a single student by ID
    pub async fn get_student(&self, id: Uuid) -> Result<Option<Student>, String> {
        let db = self.students.lock().await;
        let result = db.get(&id).cloned();
        if result.is_some() {
            tracing::info!("✓ Retrieved student (ID: {})", id);
        } else {
            tracing::warn!("✗ Student not found (ID: {})", id);
        }
        Ok(result)
    }

    /// Update student's term scores
    pub async fn update_scores(&self, id: Uuid, scores: Vec<i32>) -> Result<Student, String> {
        let mut db = self.students.lock().await;
        
        match db.get_mut(&id) {
            Some(student) => {
                student.term_scores = scores.clone();
                tracing::info!("✓ Updated scores for student (ID: {}) - {:?}", id, scores);
                Ok(student.clone())
            }
            None => {
                tracing::warn!("✗ Failed to update scores - Student not found (ID: {})", id);
                Err("Student not found".to_string())
            }
        }
    }

    /// Delete a student
    pub async fn delete_student(&self, id: Uuid) -> Result<bool, String> {
        let mut db = self.students.lock().await;
        let deleted = db.remove(&id).is_some();
        if deleted {
            tracing::info!("✓ Deleted student (ID: {})", id);
        } else {
            tracing::warn!("✗ Failed to delete - Student not found (ID: {})", id);
        }
        Ok(deleted)
    }

    /// Get total student count
    pub async fn student_count(&self) -> Result<usize, String> {
        let db = self.students.lock().await;
        Ok(db.len())
    }

    /// Get total student count by class
    pub async fn student_count_by_class(&self, class_id: Uuid) -> Result<usize, String> {
        let db = self.students.lock().await;
        let count = db.values().filter(|s| s.class_id == class_id).count();
        Ok(count)
    }

    // ========== CLASS OPERATIONS ==========

    /// Create a new class
    pub async fn create_class(&self, class: Class) -> Result<Class, String> {
        let mut db = self.classes.lock().await;
        db.insert(class.id, class.clone());
        tracing::info!("✓ Created class: {} (ID: {})", class.name, class.id);
        Ok(class)
    }

    /// Get all classes
    pub async fn get_classes(&self) -> Result<Vec<Class>, String> {
        let db = self.classes.lock().await;
        let mut classes: Vec<Class> = db.values().cloned().collect();
        classes.sort_by(|a, b| b.created_at.cmp(&a.created_at));
        tracing::info!("✓ Retrieved {} classes", classes.len());
        Ok(classes)
    }

    /// Get classes by school
    pub async fn get_classes_by_school(&self, school_id: Uuid) -> Result<Vec<Class>, String> {
        let db = self.classes.lock().await;
        let mut classes: Vec<Class> = db
            .values()
            .filter(|c| c.school_id == school_id)
            .cloned()
            .collect();
        classes.sort_by(|a, b| b.created_at.cmp(&a.created_at));
        tracing::info!("✓ Retrieved {} classes for school {}", classes.len(), school_id);
        Ok(classes)
    }

    /// Get a single class by ID
    pub async fn get_class(&self, id: Uuid) -> Result<Option<Class>, String> {
        let db = self.classes.lock().await;
        Ok(db.get(&id).cloned())
    }

    /// Get total class count
    pub async fn class_count(&self) -> Result<usize, String> {
        let db = self.classes.lock().await;
        Ok(db.len())
    }

    /// Delete a class
    pub async fn delete_class(&self, id: Uuid) -> Result<bool, String> {
        let mut db = self.classes.lock().await;
        let deleted = db.remove(&id).is_some();
        if deleted {
            tracing::info!("✓ Deleted class (ID: {})", id);
        }
        Ok(deleted)
    }

    // ========== SUBJECT OPERATIONS ==========

    /// Create a new subject
    pub async fn create_subject(&self, subject: Subject) -> Result<Subject, String> {
        let mut db = self.subjects.lock().await;
        db.insert(subject.id, subject.clone());
        tracing::info!("✓ Created subject: {} (ID: {})", subject.name, subject.id);
        Ok(subject)
    }

    /// Get all subjects
    pub async fn get_subjects(&self) -> Result<Vec<Subject>, String> {
        let db = self.subjects.lock().await;
        let mut subjects: Vec<Subject> = db.values().cloned().collect();
        subjects.sort_by(|a, b| a.name.cmp(&b.name));
        tracing::info!("✓ Retrieved {} subjects", subjects.len());
        Ok(subjects)
    }

    /// Get subjects by class ID
    pub async fn get_subjects_by_class(&self, class_id: Uuid) -> Result<Vec<Subject>, String> {
        let db = self.subjects.lock().await;
        let mut subjects: Vec<Subject> = db
            .values()
            .filter(|s| s.class_id == class_id)
            .cloned()
            .collect();
        subjects.sort_by(|a, b| a.name.cmp(&b.name));
        tracing::info!("✓ Retrieved {} subjects for class {}", subjects.len(), class_id);
        Ok(subjects)
    }

    /// Get a single subject by ID
    pub async fn get_subject(&self, id: Uuid) -> Result<Option<Subject>, String> {
        let db = self.subjects.lock().await;
        Ok(db.get(&id).cloned())
    }

    /// Delete a subject
    pub async fn delete_subject(&self, id: Uuid) -> Result<bool, String> {
        let mut db = self.subjects.lock().await;
        let deleted = db.remove(&id).is_some();
        if deleted {
            tracing::info!("✓ Deleted subject (ID: {})", id);
        }
        Ok(deleted)
    }

    // ========== SCORE OPERATIONS ==========

    /// Create a new score record
    pub async fn create_score(&self, score: Score) -> Result<Score, String> {
        let mut db = self.scores.lock().await;
        db.insert(score.id, score.clone());
        tracing::info!(
            "✓ Created score for student {} in subject {}",
            score.student_id,
            score.subject_id
        );
        Ok(score)
    }

    /// Get all scores
    pub async fn get_scores(&self) -> Result<Vec<Score>, String> {
        let db = self.scores.lock().await;
        let scores: Vec<Score> = db.values().cloned().collect();
        tracing::info!("✓ Retrieved {} scores", scores.len());
        Ok(scores)
    }

    /// Get scores for a specific student
    pub async fn get_student_scores(&self, student_id: Uuid) -> Result<Vec<Score>, String> {
        let db = self.scores.lock().await;
        let mut scores: Vec<Score> = db
            .values()
            .filter(|s| s.student_id == student_id)
            .cloned()
            .collect();
        scores.sort_by_key(|s| s.created_at);
        Ok(scores)
    }

    /// Get scores for a specific class
    pub async fn get_class_scores(&self, class_id: Uuid) -> Result<Vec<Score>, String> {
        let db = self.scores.lock().await;
        let scores: Vec<Score> = db
            .values()
            .filter(|s| s.class_id == class_id)
            .cloned()
            .collect();
        Ok(scores)
    }

    /// Get scores for a specific subject
    pub async fn get_subject_scores(&self, subject_id: Uuid) -> Result<Vec<Score>, String> {
        let db = self.scores.lock().await;
        let scores: Vec<Score> = db
            .values()
            .filter(|s| s.subject_id == subject_id)
            .cloned()
            .collect();
        Ok(scores)
    }

    /// Get a single score by ID
    pub async fn get_score(&self, id: Uuid) -> Result<Option<Score>, String> {
        let db = self.scores.lock().await;
        Ok(db.get(&id).cloned())
    }

    /// Update a score
    pub async fn update_score(
        &self,
        id: Uuid,
        first_test: Option<i32>,
        second_test: Option<i32>,
        exam: Option<i32>,
    ) -> Result<Score, String> {
        let mut db = self.scores.lock().await;

        match db.get_mut(&id) {
            Some(score) => {
                if let Some(ft) = first_test {
                    score.first_test = ft;
                }
                if let Some(st) = second_test {
                    score.second_test = st;
                }
                if let Some(ex) = exam {
                    score.exam = ex;
                }
                score.total = Score::calculate_total(score.first_test, score.second_test, score.exam);
                tracing::info!("✓ Updated score (ID: {})", id);
                Ok(score.clone())
            }
            None => {
                Err("Score not found".to_string())
            }
        }
    }

    /// Delete a score
    pub async fn delete_score(&self, id: Uuid) -> Result<bool, String> {
        let mut db = self.scores.lock().await;
        let deleted = db.remove(&id).is_some();
        if deleted {
            tracing::info!("✓ Deleted score (ID: {})", id);
        }
        Ok(deleted)
    }

    // ========== GRADING CONFIG OPERATIONS ==========

    /// Get grading configuration for a school
    pub async fn get_grading_config(&self, school_id: Uuid) -> Result<GradingConfig, String> {
        let db = self.grading_configs.lock().await;
        db.get(&school_id)
            .cloned()
            .ok_or_else(|| format!("Grading configuration not found for school {}", school_id))
    }

    /// Get all grading configurations
    pub async fn get_all_grading_configs(&self) -> Result<Vec<GradingConfig>, String> {
        let db = self.grading_configs.lock().await;
        let configs: Vec<GradingConfig> = db.values().cloned().collect();
        Ok(configs)
    }

    /// Create grading configuration for a school
    pub async fn create_grading_config(&self, config: GradingConfig) -> Result<GradingConfig, String> {
        let mut db = self.grading_configs.lock().await;
        db.insert(config.school_id, config.clone());
        tracing::info!("✓ Created grading configuration for school {}: test1={}, test2={}, exam={}", 
            config.school_id, config.test1_max, config.test2_max, config.exam_max);
        Ok(config)
    }

    /// Update grading configuration
    pub async fn update_grading_config(
        &self,
        config_id: Uuid,
        payload: UpdateGradingConfigRequest,
    ) -> Result<GradingConfig, String> {
        let mut db = self.grading_configs.lock().await;

        match db.get_mut(&config_id) {
            Some(config) => {
                if let Some(test1) = payload.test1_max {
                    if test1 > 0 {
                        config.test1_max = test1;
                    }
                }
                if let Some(test2) = payload.test2_max {
                    if test2 > 0 {
                        config.test2_max = test2;
                    }
                }
                if let Some(exam) = payload.exam_max {
                    if exam > 0 {
                        config.exam_max = exam;
                    }
                }
                config.total_max = config.test1_max + config.test2_max + config.exam_max;
                tracing::info!("✓ Updated grading configuration for school {}", config_id);
                Ok(config.clone())
            }
            None => Err(format!("Grading configuration not found for school {}", config_id)),
        }
    }

    /// Utility: Calculate average score for a student in a class
    pub async fn get_student_average(&self, student_id: Uuid, class_id: Uuid) -> Result<f64, String> {
        let db = self.scores.lock().await;
        let scores: Vec<&Score> = db
            .values()
            .filter(|s| s.student_id == student_id && s.class_id == class_id)
            .collect();
        
        if scores.is_empty() {
            return Ok(0.0);
        }
        
        let total: i32 = scores.iter().map(|s| s.total).sum();
        Ok(total as f64 / scores.len() as f64)
    }

    /// Get ranked students in a class (highest average to lowest)
    pub async fn get_class_ranking(&self, class_id: Uuid) -> Result<Vec<(Uuid, String, f64)>, String> {
        let students_db = self.students.lock().await;
        let scores_db = self.scores.lock().await;
        
        let mut student_averages: Vec<(Uuid, String, f64)> = Vec::new();
        
        for student in students_db.values() {
            if student.class_id == class_id {
                let scores: Vec<&Score> = scores_db
                    .values()
                    .filter(|s| s.student_id == student.id && s.class_id == class_id)
                    .collect();
                
                let average = if !scores.is_empty() {
                    let total: i32 = scores.iter().map(|s| s.total).sum();
                    total as f64 / scores.len() as f64
                } else {
                    0.0
                };
                
                student_averages.push((student.id, student.name.clone(), average));
            }
        }
        
        // Sort by average (highest first), then by name (alphabetically) for ties
        student_averages.sort_by(|a, b| {
            let avg_cmp = b.2.partial_cmp(&a.2).unwrap_or(std::cmp::Ordering::Equal);
            if avg_cmp == std::cmp::Ordering::Equal {
                a.1.cmp(&b.1)
            } else {
                avg_cmp
            }
        });
        
        Ok(student_averages)
    }

    /// Get average score for entire class
    pub async fn get_class_average(&self, class_id: Uuid) -> Result<f64, String> {
        let scores_db = self.scores.lock().await;
        let class_scores: Vec<&Score> = scores_db
            .values()
            .filter(|s| s.class_id == class_id)
            .collect();
        
        if class_scores.is_empty() {
            return Ok(0.0);
        }
        
        let total: i32 = class_scores.iter().map(|s| s.total).sum();
        Ok(total as f64 / class_scores.len() as f64)
    }
}
