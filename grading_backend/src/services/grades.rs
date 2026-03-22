use std::collections::BTreeMap;
use crate::models::Student;
use serde::{Deserialize, Serialize};

/// Grade thresholds for assigning letter grades
/// Stored in descending order (A threshold > B threshold > etc.)
/// Example: A=70.0, B=60.0, C=50.0, D=45.0, F=0.0
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GradeThresholds {
    /// BTreeMap maintains sorted order (descending when iterating in reverse)
    thresholds: BTreeMap<String, f64>,
}

impl GradeThresholds {
    /// Create default grade thresholds
    pub fn default() -> Self {
        let mut thresholds = BTreeMap::new();
        thresholds.insert("A".to_string(), 70.0);
        thresholds.insert("B".to_string(), 60.0);
        thresholds.insert("C".to_string(), 50.0);
        thresholds.insert("D".to_string(), 45.0);
        thresholds.insert("F".to_string(), 0.0);

        GradeThresholds { thresholds }
    }

    /// Create custom grade thresholds from a list of (grade, threshold) tuples
    /// Example: vec![("A", 90.0), ("B", 80.0), ("C", 70.0), ("D", 60.0), ("F", 0.0)]
    pub fn custom(grades: Vec<(&str, f64)>) -> Self {
        let mut thresholds = BTreeMap::new();
        for (grade, threshold) in grades {
            thresholds.insert(grade.to_string(), threshold);
        }
        GradeThresholds { thresholds }
    }

    /// Get the letter grade for a given score
    pub fn get_grade(&self, score: f64) -> String {
        // Sort thresholds by value in descending order, then find the highest threshold met
        let mut sorted: Vec<_> = self.thresholds.iter().collect();
        sorted.sort_by(|a, b| b.1.partial_cmp(a.1).unwrap()); // Sort by threshold value, descending

        for (grade, threshold) in sorted {
            if score >= *threshold {
                return grade.clone();
            }
        }
        // Fallback to F if score is below all thresholds
        "F".to_string()
    }

    /// Get all thresholds as a reference
    pub fn thresholds(&self) -> &BTreeMap<String, f64> {
        &self.thresholds
    }
}

impl Default for GradeThresholds {
    fn default() -> Self {
        Self::default()
    }
}

/// Score statistics for a student
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScoreStats {
    pub total: i32,
    pub count: usize,
    pub average: f64,
    pub min: Option<i32>,
    pub max: Option<i32>,
}

/// Calculate total and average scores
pub async fn calculate_scores(student: &Student) -> ScoreStats {
    let scores = &student.term_scores;
    let count = scores.len();

    let total: i32 = scores.iter().sum();
    let average = if count > 0 {
        total as f64 / count as f64
    } else {
        0.0
    };

    let min = scores.iter().copied().min();
    let max = scores.iter().copied().max();

    ScoreStats {
        total,
        count,
        average,
        min,
        max,
    }
}

/// Assign a letter grade based on average score and thresholds
pub async fn assign_grade(average: f64, thresholds: &GradeThresholds) -> String {
    thresholds.get_grade(average)
}

/// Generate a detailed report for a student
pub async fn generate_report(
    student: &Student,
    thresholds: &GradeThresholds,
) -> GradeReport {
    let stats = calculate_scores(student).await;
    let grade = assign_grade(stats.average, thresholds).await;

    GradeReport {
        id: student.id,
        name: student.name.clone(),
        class_id: student.class_id,
        scores: student.term_scores.clone(),
        total: stats.total,
        count: stats.count,
        average: stats.average,
        min: stats.min,
        max: stats.max,
        grade,
    }
}

/// Generate a human-readable report string
pub async fn generate_report_string(
    student: &Student,
    thresholds: &GradeThresholds,
) -> String {
    let stats = calculate_scores(student).await;
    let grade = assign_grade(stats.average, thresholds).await;

    format!(
        "=== STUDENT GRADE REPORT ===\n\
         Name: {}\n\
         Class ID: {}\n\
         Term Scores: {:?}\n\
         Total: {}\n\
         Average: {:.2}\n\
         Range: {} - {}\n\
         Letter Grade: {}\n\
         ===========================",
        student.name,
        student.class_id,
        student.term_scores,
        stats.total,
        stats.average,
        stats.min.unwrap_or(0),
        stats.max.unwrap_or(0),
        grade
    )
}

/// Comprehensive grade report with all statistics
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GradeReport {
    pub id: uuid::Uuid,
    pub name: String,
    pub class_id: uuid::Uuid,
    pub scores: Vec<i32>,
    pub total: i32,
    pub count: usize,
    pub average: f64,
    pub min: Option<i32>,
    pub max: Option<i32>,
    pub grade: String,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_default_thresholds() {
        let thresholds = GradeThresholds::default();
        assert_eq!(thresholds.get_grade(75.0), "A");
        assert_eq!(thresholds.get_grade(65.0), "B");
        assert_eq!(thresholds.get_grade(55.0), "C");
        assert_eq!(thresholds.get_grade(47.0), "D");
        assert_eq!(thresholds.get_grade(30.0), "F");
    }

    #[test]
    fn test_custom_thresholds() {
        let thresholds = GradeThresholds::custom(vec![
            ("A", 90.0),
            ("B", 80.0),
            ("C", 70.0),
            ("D", 60.0),
            ("F", 0.0),
        ]);
        assert_eq!(thresholds.get_grade(92.0), "A");
        assert_eq!(thresholds.get_grade(85.0), "B");
        assert_eq!(thresholds.get_grade(72.0), "C");
        assert_eq!(thresholds.get_grade(65.0), "D");
        assert_eq!(thresholds.get_grade(30.0), "F");
    }

    #[test]
    fn test_edge_cases() {
        let thresholds = GradeThresholds::default();
        assert_eq!(thresholds.get_grade(70.0), "A"); // Exactly at threshold
        assert_eq!(thresholds.get_grade(69.9), "B"); // Just below A threshold
        assert_eq!(thresholds.get_grade(0.0), "F"); // Below all thresholds
        assert_eq!(thresholds.get_grade(100.0), "A"); // Above all thresholds
    }
}

pub fn calculate_total(test1: f64, test2: f64, exam: f64, weights: (f64, f64, f64)) -> f64 {
    let (test1_weight, test2_weight, exam_weight) = weights;
    (test1 * test1_weight) + (test2 * test2_weight) + (exam * exam_weight)
}

pub fn calculate_student_average(subject_totals: &[f64]) -> f64 {
    let total: f64 = subject_totals.iter().sum();
    total / subject_totals.len() as f64
}

pub fn rank_students(mut students: Vec<(String, f64)>) -> Vec<(String, f64, usize)> {
    students.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
    students.into_iter()
        .enumerate()
        .map(|(index, (name, score))| (name, score, index + 1))
        .collect()
}
