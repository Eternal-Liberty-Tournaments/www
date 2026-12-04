package com.eternalliberty.app.presentation

import com.eternalliberty.shared.domain.result.DomainError
import kotlinx.datetime.LocalDate
import kotlinx.datetime.LocalDateTime

/** Presentation-only formatting (kept out of the domain). English for now; move to resources for i18n. */
private val months = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")

fun formatDateRange(start: LocalDate, end: LocalDate): String {
    val startMonth = months[start.month.ordinal]
    val endMonth = months[end.month.ordinal]
    return when {
        start == end -> "$startMonth ${start.day}, ${start.year}"
        start.month == end.month && start.year == end.year -> "$startMonth ${start.day}–${end.day}, ${end.year}"
        else -> "$startMonth ${start.day} – $endMonth ${end.day}, ${end.year}"
    }
}

fun formatDayTime(dateTime: LocalDateTime): String {
    val day = dateTime.dayOfWeek.name.take(3).lowercase().replaceFirstChar { it.uppercase() }
    val hour12 = (dateTime.hour % 12).let { if (it == 0) 12 else it }
    val minutes = dateTime.minute.toString().padStart(2, '0')
    val amPm = if (dateTime.hour < 12) "AM" else "PM"
    return "$day $hour12:$minutes $amPm"
}

fun formatFee(cents: Int?): String? = cents?.let { "$" + (it / 100) + if (it % 100 != 0) ".${(it % 100).toString().padStart(2, '0')}" else "" }

fun DomainError.toMessage(): String = when (this) {
    DomainError.Network -> "No connection. Check your internet and try again."
    DomainError.NotFound -> "We couldn't find that event."
    DomainError.Unauthorized -> "You don't have access to this."
    is DomainError.Unknown -> "Something went wrong. Please try again."
}
