package com.eternalliberty.shared.domain.result

/**
 * Result of a domain operation. Repositories never throw to callers: they return an Outcome,
 * so every failure path is visible in the type and handled explicitly in ViewModels.
 */
sealed interface Outcome<out T> {
    data class Success<T>(val value: T) : Outcome<T>
    data class Failure(val error: DomainError) : Outcome<Nothing>
}

/** Failures the UI can reason about. Keep this small; map infrastructure exceptions into it in the data layer. */
sealed interface DomainError {
    data object Network : DomainError
    data object NotFound : DomainError
    data object Unauthorized : DomainError
    data class Unknown(val message: String?) : DomainError
}

inline fun <T, R> Outcome<T>.map(transform: (T) -> R): Outcome<R> = when (this) {
    is Outcome.Success -> Outcome.Success(transform(value))
    is Outcome.Failure -> this
}
