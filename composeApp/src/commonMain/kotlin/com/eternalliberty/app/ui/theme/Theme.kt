package com.eternalliberty.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

/** Brand colors from the website design (gold on near-black). Fonts: add Gentium Book Plus via compose resources. */
private val EltColors = darkColorScheme(
    primary = Color(0xFFC8A97E),     // liberty gold
    onPrimary = Color(0xFF111111),
    background = Color(0xFF111111),
    onBackground = Color(0xFFF2EEE7),
    surface = Color(0xFF1A1816),
    onSurface = Color(0xFFF2EEE7),
    surfaceVariant = Color(0xFF2C2A26),
    onSurfaceVariant = Color(0xFFA8A196),
)

@Composable
fun EltTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = EltColors, content = content)
}
