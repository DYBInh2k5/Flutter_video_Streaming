import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppConfig {
  // API Configuration
  static const String apiBaseUrl = 'http://192.168.1.100:5000/api'; // Change to your IP
  static const String apiTimeout = '30'; // seconds

  // App Information
  static const String appName = 'StreamFlix';
  static const String appVersion = '1.0.0';

  // Stripe Configuration
  static const String stripePublishableKey = 'pk_test_...'; // Add your key
  static const String stripeMerchantCountryCode = 'US';

  // Firebase Configuration (if using Firebase)
  static const String firebaseProjectId = 'your-project-id';

  // Subscription Plans
  static const Map<String, dynamic> subscriptionPlans = {
    'free': {
      'name': 'Free Plan',
      'price': 0.0,
      'currency': 'USD',
      'maxQuality': '480p',
      'features': ['Watch videos', 'Ads included', 'Limited quality'],
    },
    'monthly': {
      'name': 'Monthly Premium',
      'price': 9.99,
      'currency': 'USD',
      'maxQuality': '1080p',
      'features': ['No ads', 'HD & 4K quality', 'Offline download', 'Priority support'],
    },
    'yearly': {
      'name': 'Yearly Premium',
      'price': 99.99,
      'currency': 'USD',
      'maxQuality': '1080p',
      'features': ['No ads', 'HD & 4K quality', 'Offline download', 'Priority support'],
    },
  };

  // Video Quality Options
  static const List<String> videoQualities = ['480p', '720p', '1080p', '2K', '4K'];

  // Pagination
  static const int defaultPageSize = 10;
  static const int defaultVideoPageSize = 15;
}

class AppTheme {
  // Colors
  static const Color primaryColor = Color(0xFF6C5CE7);
  static const Color secondaryColor = Color(0xFFFF6348);
  static const Color backgroundColor = Color(0xFF1E1E2E);
  static const Color surfaceColor = Color(0xFF2D2D3D);
  static const Color tertiaryColor = Color(0xFF00D4FF);
  static const Color errorColor = Color(0xFFE74C3C);
  static const Color successColor = Color(0xFF27AE60);

  // Dark Theme
  static ThemeData darkTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    primaryColor: primaryColor,
    scaffoldBackgroundColor: backgroundColor,
    appBarTheme: AppBarTheme(
      backgroundColor: surfaceColor,
      elevation: 0,
      titleTextStyle: GoogleFonts.poppins(
        fontSize: 20,
        fontWeight: FontWeight.w600,
        color: Colors.white,
      ),
    ),
    textTheme: GoogleFonts.poppinsTextTheme(
      ThemeData(brightness: Brightness.dark).textTheme,
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: primaryColor,
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        textStyle: GoogleFonts.poppins(
          fontSize: 16,
          fontWeight: FontWeight.w600,
        ),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: surfaceColor,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide.none,
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      hintStyle: GoogleFonts.poppins(
        color: Colors.grey[400],
      ),
    ),
  );
}

class AppSpacing {
  static const double xs = 4.0;
  static const double sm = 8.0;
  static const double md = 16.0;
  static const double lg = 24.0;
  static const double xl = 32.0;
  static const double xxl = 48.0;
}

class AppRadius {
  static const double sm = 8.0;
  static const double md = 12.0;
  static const double lg = 16.0;
  static const double xl = 24.0;
  static const double circle = 50.0;
}

class AppFontSizes {
  static const double xs = 12.0;
  static const double sm = 14.0;
  static const double md = 16.0;
  static const double lg = 18.0;
  static const double xl = 20.0;
  static const double xxl = 24.0;
  static const double xxxl = 32.0;
}
