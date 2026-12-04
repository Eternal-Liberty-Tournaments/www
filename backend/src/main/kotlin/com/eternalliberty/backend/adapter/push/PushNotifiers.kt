package com.eternalliberty.backend.adapter.push

import com.eternalliberty.backend.application.port.PushNotifier
import com.google.auth.oauth2.GoogleCredentials
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.Message
import com.google.firebase.messaging.Notification
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.slf4j.LoggerFactory
import java.io.FileInputStream

/**
 * Current push provider: Firebase Cloud Messaging (Android, iOS and web).
 * Uses topics — clients subscribe to `t_<tournamentId>` and `elt_all` — so broadcasts need no device-token bookkeeping.
 */
class FcmPushNotifier(credentialsPath: String) : PushNotifier {
    private val messaging: FirebaseMessaging = FirebaseOptions.builder()
        .setCredentials(GoogleCredentials.fromStream(FileInputStream(credentialsPath)))
        .build()
        .let { FirebaseMessaging.getInstance(FirebaseApp.initializeApp(it)) }

    override suspend fun notifyTournament(tournamentId: String, title: String, body: String) =
        send(topicFor(tournamentId), title, body, tournamentId)

    override suspend fun notifyEveryone(title: String, body: String) = send("elt_all", title, body, null)

    private suspend fun send(topic: String, title: String, body: String, tournamentId: String?) {
        val message = Message.builder()
            .setTopic(topic)
            .setNotification(Notification.builder().setTitle(title).setBody(body).build())
            .apply { if (tournamentId != null) putData("tournamentId", tournamentId) }
            .build()
        withContext(Dispatchers.IO) { messaging.send(message) }
    }

    companion object {
        /** FCM topic names allow [a-zA-Z0-9-_.~%] only. */
        fun topicFor(tournamentId: String) = "t_" + tournamentId.replace(Regex("[^a-zA-Z0-9-_.~%]"), "_")
    }
}

/** Used when no push credentials are configured (local dev, tests): logs instead of sending. */
class LoggingPushNotifier : PushNotifier {
    private val log = LoggerFactory.getLogger(LoggingPushNotifier::class.java)
    override suspend fun notifyTournament(tournamentId: String, title: String, body: String) = log.info("[push] $tournamentId: $title — $body")
    override suspend fun notifyEveryone(title: String, body: String) = log.info("[push] everyone: $title — $body")
}
