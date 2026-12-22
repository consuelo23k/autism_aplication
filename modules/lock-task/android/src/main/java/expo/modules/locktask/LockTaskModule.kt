package expo.modules.locktask

import android.app.ActivityManager
import android.content.Context
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Liga/desliga a fixação de tela (lock task) do Android na Activity atual. */
class LockTaskModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LockTask")

    // Sem "dono do dispositivo", o Android mostra o aviso "Fixar este app?" na 1ª vez.
    AsyncFunction("start") {
      val activity = appContext.currentActivity ?: return@AsyncFunction false
      activity.startLockTask()
      true
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("stop") {
      val activity = appContext.currentActivity ?: return@AsyncFunction false
      try {
        activity.stopLockTask()
      } catch (_: Exception) {
        // Já estava solto.
      }
      true
    }.runOnQueue(Queues.MAIN)

    Function("isLocked") {
      val context = appContext.reactContext ?: return@Function false
      val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      am.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE
    }
  }
}
