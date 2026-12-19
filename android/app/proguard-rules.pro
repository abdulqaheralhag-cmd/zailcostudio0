# ProGuard / R8 rules for Capacitor Release builds (com.zailco.mediastudio)

# Preserve Capacitor JavaScript bridge & plugin annotations
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
    @com.getcapacitor.PluginMethod <methods>;
}
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }

# Preserve Cordova compatibility classes if present
-keep class org.apache.cordova.** { *; }
-dontwarn org.apache.cordova.**

# Preserve WebView & AndroidX reflection entry points
-keepclassmembers class * extends android.webkit.WebViewClient {
    public boolean shouldOverrideUrlLoading(android.webkit.WebView, android.webkit.WebResourceRequest);
}
-dontwarn com.google.errorprone.annotations.**
