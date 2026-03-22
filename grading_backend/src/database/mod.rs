use sqlx::{Pool, Postgres};

pub async fn connect_to_database() -> Result<Pool<Postgres>, sqlx::Error> {
    let database_url = std::env::var("DATABASE_URL")
        .expect("DATABASE_URL must be set in .env file");

    let pool = Pool::<Postgres>::connect(&database_url).await?;
    Ok(pool)
}
