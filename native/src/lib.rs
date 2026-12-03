use napi_derive::napi;

#[napi(object)]
pub struct RuntimeHealth {
    pub available: bool,
    pub engine: String,
}

#[napi]
pub fn health_check() -> RuntimeHealth {
    RuntimeHealth {
        available: true,
        engine: "rust-napi".to_string(),
    }
}

/// Clamp a requested batch size to a configured safe upper bound.
#[napi]
pub fn clamp_batch_size(requested: u32, maximum: u32) -> u32 {
    requested.min(maximum.max(1))
}
