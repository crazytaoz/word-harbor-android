import android.os.SystemClock;
import android.view.InputDevice;
import android.view.InputEvent;
import android.view.MotionEvent;
import java.lang.reflect.Method;

/** Runs as the ADB shell user, on a disposable emulator only. Not installed with the game. */
public final class AndroidGesture {
    public static void main(String[] args) throws Exception {
        if (args.length < 4 || args.length % 2 != 0) throw new IllegalArgumentException("Need x y pairs");
        Class<?> type;
        try {
            type = Class.forName("android.hardware.input.InputManagerGlobal");
        } catch (ClassNotFoundException oldAndroid) {
            type = Class.forName("android.hardware.input.InputManager");
        }
        Object manager = type.getMethod("getInstance").invoke(null);
        Method send = type.getMethod("injectInputEvent", InputEvent.class, int.class);
        long down = SystemClock.uptimeMillis();
        float lastX = Float.parseFloat(args[0]), lastY = Float.parseFloat(args[1]);
        event(send, manager, down, MotionEvent.ACTION_DOWN, lastX, lastY);
        for (int i = 2; i < args.length; i += 2) {
            float x = Float.parseFloat(args[i]), y = Float.parseFloat(args[i + 1]);
            for (int j = 1; j <= 12; j++) {
                SystemClock.sleep(23);
                event(send, manager, down, MotionEvent.ACTION_MOVE,
                        lastX + (x - lastX) * j / 12, lastY + (y - lastY) * j / 12);
            }
            lastX = x;
            lastY = y;
        }
        event(send, manager, down, MotionEvent.ACTION_UP, lastX, lastY);
    }

    private static void event(Method send, Object manager, long down, int action, float x, float y)
            throws Exception {
        MotionEvent e = MotionEvent.obtain(down, SystemClock.uptimeMillis(), action, x, y, 0);
        try {
            e.setSource(InputDevice.SOURCE_TOUCHSCREEN);
            if (!Boolean.TRUE.equals(send.invoke(manager, e, 2))) {
                throw new IllegalStateException("Emulator rejected touchscreen event: " + action);
            }
        } finally {
            e.recycle();
        }
    }
}
