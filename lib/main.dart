import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'screens/buddy_finder/buddies_screen.dart';
import 'screens/buddy_finder/trips_screen.dart';
import 'screens/call_screen.dart';
import 'screens/chat_options_screen.dart';
import 'screens/buddy_finder/discover_screen.dart';
import 'screens/messages_screen.dart';
import 'screens/new_chat_screen.dart';
import 'screens/notifications_screen.dart';
import 'screens/options_screen.dart';
import 'screens/profile_screen.dart';
import 'screens/buddy_finder/trip_room_screen.dart';
import 'screens/video_call_screen.dart';
import 'widgets/common/bottom_navigation.dart';
import 'widgets/common/header.dart';
import 'widgets/common/sidebar.dart';
import 'widgets/common/sos_modal.dart';
import 'widgets/common/toaster.dart';

void main() {
  runApp(const WildStrideApp());
}

class WildStrideApp extends StatelessWidget {
  const WildStrideApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'WildStride',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF003B2E), // Forest green
          brightness: Brightness.light,
        ),
        useMaterial3: true,
      ),
      darkTheme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF003B2E), // Forest green
          brightness: Brightness.dark,
        ),
        useMaterial3: true,
      ),
      home: const MainNavigationScreen(),
      debugShowCheckedModeBanner: false,
    );
  }
}

class MainNavigationScreen extends StatefulWidget {
  const MainNavigationScreen({super.key});

  @override
  State<MainNavigationScreen> createState() => _MainNavigationScreenState();
}

class _MainNavigationScreenState extends State<MainNavigationScreen> {
  String _activeTab = 'discover';
  bool _isSidebarOpen = false;
  bool _showSOSModal = false;
  bool _isAuthenticated = false;
  bool _isCheckingAuth = true;

  @override
  void initState() {
    super.initState();
    _checkAuthStatus();
  }

  Future<void> _checkAuthStatus() async {
    final prefs = await SharedPreferences.getInstance();
    final authStatus = prefs.getBool('wildstride_auth') ?? false;
    
    setState(() {
      _isAuthenticated = authStatus;
      _isCheckingAuth = false;
    });
  }

  void _handleSignIn() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('wildstride_auth', true);
    
    setState(() {
      _isAuthenticated = true;
    });
  }

  void _handleSignOut() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('wildstride_auth', false);
    
    setState(() {
      _isAuthenticated = false;
      _activeTab = 'discover';
      _isSidebarOpen = false;
    });
  }

  void _handleTabChange(String tab) {
    setState(() {
      _activeTab = tab;
    });
  }

  void _handleMenuClick() {
    setState(() {
      _isSidebarOpen = true;
    });
  }

  void _handleSOSClick() {
    setState(() {
      _showSOSModal = true;
    });
  }

  void _handleNavigate(String screen) {
    setState(() {
      _activeTab = screen;
      _isSidebarOpen = false;
    });
  }

  void _closeSidebar() {
    setState(() {
      _isSidebarOpen = false;
    });
  }

  void _closeSOSModal() {
    setState(() {
      _showSOSModal = false;
    });
  }

  Widget _renderActiveScreen() {
    switch (_activeTab) {
      case 'discover':
        return const DiscoverScreen();
      case 'trips':
        return const TripsScreen();
      case 'trip-room':
        return const TripRoomScreen();
      case 'messages':
        return MessagesScreen(onNavigate: _handleTabChange);
      case 'notifications':
        return const NotificationsScreen();
      case 'buddies':
        return const BuddiesScreen();
      case 'badges':
        return const BadgesScreen();
      case 'call':
        return CallScreen(
          onEndCall: () => _handleTabChange('messages'),
          onBackToMessages: () => _handleTabChange('messages'),
          onVideoCall: () => _handleTabChange('video-call'),
        );
      case 'video-call':
        return VideoCallScreen(
          onEndCall: () => _handleTabChange('messages'),
          onBackToMessages: () => _handleTabChange('messages'),
          onSwitchToAudio: () => _handleTabChange('call'),
        );
      case 'options':
        return OptionsScreen(onBack: () => _handleTabChange('discover'));
      case 'chat-options':
        return ChatOptionsScreen(onBack: () => _handleTabChange('messages'));
      case 'new-chat':
        return NewChatScreen(
          onBack: () => _handleTabChange('messages'),
          onStartChat: (dynamic userId, {Map<String, dynamic>? groupData}) {
            print('Starting chat with: $userId, $groupData');
            _handleTabChange('messages');
          },
        );
      case 'profile':
        return ProfileScreen(onBack: () => _handleTabChange('discover'));
      case 'history':
        return HistoryScreen(onBack: () => _handleTabChange('discover'));
      case 'support':
        return SupportScreen(onBack: () => _handleTabChange('discover'));
      case 'settings':
        return SettingsScreen(onBack: () => _handleTabChange('discover'));
      case 'about-us':
        return AboutUsScreen(onBack: () => _handleTabChange('discover'));
      default:
        return const DiscoverScreen();
    }
  }

  // Show loading state while checking authentication
  Widget _buildLoadingScreen() {
    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              const Color(0xFF003B2E), // forest-green
              const Color(0xFF003B2E).withOpacity(0.9), // forest-green/90
              const Color(0xFFD35400), // fox-orange
            ],
          ),
        ),
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 64,
                height: 64,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [Colors.white, Color(0xFFE8D9B5)], // earth-sand
                  ),
                  borderRadius: BorderRadius.circular(32),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.1),
                      blurRadius: 8,
                      offset: const Offset(0, 2),
                    ),
                  ],
                ),
                child: const Center(
                  child: Text(
                    'W',
                    style: TextStyle(
                      color: Color(0xFF003B2E),
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'Loading Wildstride...',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 16,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // Show auth screen if not authenticated
  Widget _buildAuthScreen() {
    // Create a simple auth screen since the import is not available
    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              const Color(0xFF003B2E), // forest-green
              const Color(0xFF003B2E).withOpacity(0.9),
              const Color(0xFFD35400), // fox-orange
            ],
          ),
        ),
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 120,
                height: 120,
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [Colors.white, Color(0xFFE8D9B5)], // earth-sand
                  ),
                  borderRadius: BorderRadius.circular(60),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.2),
                      blurRadius: 12,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: const Center(
                  child: Text(
                    'W',
                    style: TextStyle(
                      color: Color(0xFF003B2E),
                      fontSize: 48,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 32),
              const Text(
                'WildStride',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 32,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'Your outdoor adventure companion',
                style: TextStyle(
                  color: Colors.white70,
                  fontSize: 16,
                ),
              ),
              const SizedBox(height: 40),
              ElevatedButton(
                onPressed: _handleSignIn,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFD35400), // fox-orange
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 16),
                  textStyle: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(30),
                  ),
                ),
                child: const Text('Sign In'),
              ),
              const SizedBox(height: 20),
              TextButton(
                onPressed: _handleSignIn,
                style: TextButton.styleFrom(
                  foregroundColor: Colors.white,
                  textStyle: const TextStyle(fontSize: 16),
                ),
                child: const Text('Create Account'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // Check if current screen should be full screen (calls and video calls only)
  bool get _isFullScreenMode => _activeTab == 'call' || _activeTab == 'video-call';

  @override
  Widget build(BuildContext context) {
    // Show loading state while checking authentication
    if (_isCheckingAuth) {
      return _buildLoadingScreen();
    }

    // Show auth screen if not authenticated
    if (!_isAuthenticated) {
      return _buildAuthScreen();
    }

    if (_isFullScreenMode) {
      return Scaffold(
        body: Container(
          color: const Color(0xFFE8D9B5).withOpacity(0.1), // earth-sand/10
          child: Stack(
            children: [
              // Full Screen Content for Calls
              _renderActiveScreen(),

              // Sidebar
              if (_isSidebarOpen)
                Sidebar(
                  isOpen: _isSidebarOpen,
                  onClose: _closeSidebar,
                  onNavigate: _handleNavigate,
                  onSignOut: _handleSignOut,
                ),

              // SOS Modal
              if (_showSOSModal)
                SOSModal(
                  isOpen: _showSOSModal,
                  onClose: _closeSOSModal,
                ),

              // Toast Notifications
              const Toaster(),
            ],
          ),
        ),
      );
    }

    return Scaffold(
      body: Container(
        color: const Color(0xFFE8D9B5).withOpacity(0.1), // earth-sand/10
        child: Stack(
          children: [
            // Header - Fixed to top
            Positioned(
              top: 0,
              left: 0,
              right: 0,
              child: Header(
                onMenuClick: _handleMenuClick,
                onSOSClick: _handleSOSClick,
                onNavigate: _handleNavigate,
              ),
            ),

            // Main Content - With padding for fixed header and bottom nav
            Positioned(
              top: 80, // Header height
              bottom: 80, // Bottom navigation height
              left: 0,
              right: 0,
              child: _renderActiveScreen(),
            ),

            // Bottom Navigation - Fixed to bottom
            Positioned(
              bottom: 0,
              left: 0,
              right: 0,
              child: BottomNavigation(
                activeTab: _activeTab,
                onTabChange: _handleTabChange,
              ),
            ),

            // Sidebar
            if (_isSidebarOpen)
              Sidebar(
                isOpen: _isSidebarOpen,
                onClose: _closeSidebar,
                onNavigate: _handleNavigate,
                onSignOut: _handleSignOut,
              ),

            // SOS Modal
            if (_showSOSModal)
              SOSModal(
                isOpen: _showSOSModal,
                onClose: _closeSOSModal,
              ),

            // Toast Notifications
            const Toaster(),
          ],
        ),
      ),
    );
  }
}

// Placeholder screens
class BadgesScreen extends StatelessWidget {
  const BadgesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Center(child: Text('Badges Screen'));
  }
}

class HistoryScreen extends StatelessWidget {
  final VoidCallback onBack;
  const HistoryScreen({required this.onBack, super.key});

  @override
  Widget build(BuildContext context) {
    return Center(child: Text('History Screen'));
  }
}

class SupportScreen extends StatelessWidget {
  final VoidCallback onBack;
  const SupportScreen({required this.onBack, super.key});

  @override
  Widget build(BuildContext context) {
    return Center(child: Text('Support Screen'));
  }
}

class SettingsScreen extends StatelessWidget {
  final VoidCallback onBack;
  const SettingsScreen({required this.onBack, super.key});

  @override
  Widget build(BuildContext context) {
    return Center(child: Text('Settings Screen'));
  }
}

class AboutUsScreen extends StatelessWidget {
  final VoidCallback onBack;
  const AboutUsScreen({required this.onBack, super.key});

  @override
  Widget build(BuildContext context) {
    return Center(child: Text('About Us Screen'));
  }
}