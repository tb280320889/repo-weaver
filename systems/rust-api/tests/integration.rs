use rust_api::health_check;

#[test]
fn health_check_returns_ok() {
    assert_eq!(health_check(), "ok");
}
