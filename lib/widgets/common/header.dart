import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';

class Header extends StatelessWidget {
  final VoidCallback onMenuClick;
  final VoidCallback onSOSClick;
  final Function(String)? onNavigate;

  const Header({
    super.key,
    required this.onMenuClick,
    required this.onSOSClick,
    this.onNavigate,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border(
          bottom: BorderSide(
            color: _getColor('#E8D7C9'), // earth-sand
            width: 1,
          ),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          // Left: Profile Picture
          _buildProfileAvatar(),
          
          const Spacer(),
          
          // Center: Wildstride Logo
          _buildLogo(),
          
          const Spacer(),
          
          // Right: Quick Access Icons and SOS
          _buildActionButtons(),
        ],
      ),
    );
  }

  Widget _buildProfileAvatar() {
    return GestureDetector(
      onTap: onMenuClick,
      child: Container(
        width: 40,
        height: 40,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          border: Border.all(
            color: _getColor('#2D5A3D').withOpacity(0.2), // forest-green/20
            width: 2,
          ),
        ),
        child: ClipOval(
          child: Image.network(
            'https://images.unsplash.com/photo-1575396565842-2fe193abbb56?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBoZWFkc2hvdCUyMHdvbWFuJTIwb3V0ZG9vciUyMWFkdmVudHVyZXxlbnwxfHx8fDE3NTYzNjMwNDZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
            fit: BoxFit.cover,
            errorBuilder: (context, error, stackTrace) {
              return Container(
                decoration: BoxDecoration(
                  color: _getColor('#E8D7C9'), // earth-sand
                  shape: BoxShape.circle,
                ),
                child: Center(
                  child: Text(
                    'JD',
                    style: TextStyle(
                      color: _getColor('#2D5A3D'), // forest-green
                      fontWeight: FontWeight.w600,
                      fontSize: 14,
                    ),
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _buildLogo() {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                _getColor('#2D5A3D'), // forest-green
                _getColor('#D97B29'), // fox-orange
              ],
            ),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Center(
            child: Text(
              'W',
              style: TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.bold,
                fontSize: 14,
              ),
            ),
          ),
        ),
        const SizedBox(width: 8),
        Text(
          'Wildstride',
          style: TextStyle(
            fontFamily: 'Inter', // Assuming you have Inter font
            fontWeight: FontWeight.bold,
            color: _getColor('#2D5A3D'), // forest-green
            fontSize: 20,
          ),
        ),
      ],
    );
  }

  Widget _buildActionButtons() {
    return Row(
      children: [
        _buildIconButton(
          icon: LucideIcons.messageCircle,
          badgeCount: 3,
          badgeColor: _getColor('#DC2626'), // lucky-red
          onTap: () => onNavigate?.call('messages'),
          tooltip: 'Messages',
        ),
        
        _buildIconButton(
          icon: LucideIcons.bell,
          badgeCount: 2,
          badgeColor: _getColor('#D97B29'), // fox-orange
          onTap: () => onNavigate?.call('notifications'),
          tooltip: 'Notifications',
        ),
        
        _buildIconButton(
          icon: LucideIcons.users,
          onTap: () => onNavigate?.call('buddies'),
          tooltip: 'Buddies',
        ),
        
        _buildIconButton(
          icon: LucideIcons.award,
          iconColor: _getColor('#B59F3B'), // gold
          onTap: () => onNavigate?.call('badges'),
          tooltip: 'Badges',
        ),
        
        // Divider
        Container(
          width: 1,
          height: 24,
          color: _getColor('#E8D7C9'), // earth-sand
          margin: const EdgeInsets.symmetric(horizontal: 8),
        ),
        
        // SOS Button
        ElevatedButton(
          onPressed: onSOSClick,
          style: ElevatedButton.styleFrom(
            backgroundColor: _getColor('#DC2626'), // lucky-red
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
            elevation: 2,
            shadowColor: Colors.black.withOpacity(0.1),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(LucideIcons.alertCircle, size: 16),
              const SizedBox(width: 8),
              Text(
                'SOS',
                style: TextStyle(
                  fontWeight: FontWeight.w600,
                  fontSize: 14,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildIconButton({
    required IconData icon,
    int? badgeCount,
    Color? badgeColor,
    Color? iconColor,
    required VoidCallback? onTap,
    required String tooltip,
  }) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 2),
      child: Stack(
        children: [
          IconButton(
            onPressed: onTap,
            icon: Icon(icon, size: 20),
            color: iconColor ?? _getColor('#6B7280'), // mountain-gray
            tooltip: tooltip,
            style: IconButton.styleFrom(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
          ),
          if (badgeCount != null && badgeCount > 0)
            Positioned(
              top: 8,
              right: 8,
              child: Container(
                width: 16,
                height: 16,
                decoration: BoxDecoration(
                  color: badgeColor ?? _getColor('#DC2626'),
                  shape: BoxShape.circle,
                ),
                child: Center(
                  child: Text(
                    badgeCount > 9 ? '9+' : badgeCount.toString(),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 10,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  // Helper method to convert hex color to Color
  Color _getColor(String hexColor) {
    hexColor = hexColor.replaceAll("#", "");
    if (hexColor.length == 6) {
      hexColor = "FF$hexColor";
    }
    return Color(int.parse(hexColor, radix: 16));
  }
}