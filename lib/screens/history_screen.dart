import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

// Enums for type safety
enum AdventureStatus { completed, cancelled, ongoing }
enum AdventureCategory { hiking, camping, climbing, photography, cycling }
enum Difficulty { easy, moderate, hard }

// Data models
class Participant {
  final int id;
  final String name;
  final String avatar;

  Participant({required this.id, required this.name, required this.avatar});
}

class Adventure {
  final int id;
  final String title;
  final String location;
  final String date;
  final String duration;
  final double rating;
  final int photos;
  final List<Participant> participants;
  final AdventureStatus status;
  final AdventureCategory category;
  final Difficulty difficulty;
  final String coverImage;
  final List<String> highlights;
  final String? distance;
  final String? elevation;

  Adventure({
    required this.id,
    required this.title,
    required this.location,
    required this.date,
    required this.duration,
    required this.rating,
    required this.photos,
    required this.participants,
    required this.status,
    required this.category,
    required this.difficulty,
    required this.coverImage,
    required this.highlights,
    this.distance,
    this.elevation,
  });
}

// Mock data
final List<Adventure> mockAdventures = [
  Adventure(
    id: 1,
    title: 'Banff National Park Hiking',
    location: 'Banff, Alberta',
    date: '2024-08-15',
    duration: '3 days',
    rating: 5,
    photos: 47,
    participants: [
      Participant(id: 1, name: 'Alex Chen', avatar: '/api/placeholder/40/40'),
      Participant(id: 2, name: 'Sarah Kim', avatar: '/api/placeholder/40/40'),
      Participant(id: 3, name: 'Mike Johnson', avatar: '/api/placeholder/40/40'),
    ],
    status: AdventureStatus.completed,
    category: AdventureCategory.hiking,
    difficulty: Difficulty.moderate,
    coverImage: '/api/placeholder/300/200',
    highlights: ['Lake Louise', 'Moraine Lake', 'Plain of Six Glaciers'],
    distance: '24.5 km',
    elevation: '850m gain',
  ),
  Adventure(
    id: 2,
    title: 'Pacific Coast Trail Photography',
    location: 'Tofino, BC',
    date: '2024-07-28',
    duration: '2 days',
    rating: 4,
    photos: 63,
    participants: [
      Participant(id: 4, name: 'Emma Wilson', avatar: '/api/placeholder/40/40'),
      Participant(id: 5, name: 'Jordan Liu', avatar: '/api/placeholder/40/40'),
    ],
    status: AdventureStatus.completed,
    category: AdventureCategory.photography,
    difficulty: Difficulty.easy,
    coverImage: '/api/placeholder/300/200',
    highlights: ['Chesterman Beach', 'Wild Pacific Trail', 'Sunset Photography'],
    distance: '8.2 km',
    elevation: '120m gain',
  ),
  Adventure(
    id: 3,
    title: 'Rocky Mountain Climbing',
    location: 'Jasper, Alberta',
    date: '2024-07-10',
    duration: '4 days',
    rating: 5,
    photos: 28,
    participants: [
      Participant(id: 6, name: 'Chris Taylor', avatar: '/api/placeholder/40/40'),
      Participant(id: 7, name: 'Lisa Zhang', avatar: '/api/placeholder/40/40'),
    ],
    status: AdventureStatus.completed,
    category: AdventureCategory.climbing,
    difficulty: Difficulty.hard,
    coverImage: '/api/placeholder/300/200',
    highlights: ['Mount Edith Cavell', 'Angel Glacier', 'Valley of Five Lakes'],
    distance: '15.8 km',
    elevation: '1200m gain',
  ),
  Adventure(
    id: 4,
    title: 'Algonquin Canoe Trip',
    location: 'Algonquin Park, ON',
    date: '2024-06-22',
    duration: '5 days',
    rating: 4,
    photos: 35,
    participants: [
      Participant(id: 8, name: 'Maya Patel', avatar: '/api/placeholder/40/40'),
      Participant(id: 9, name: 'David Kim', avatar: '/api/placeholder/40/40'),
      Participant(id: 10, name: 'Sophie Chen', avatar: '/api/placeholder/40/40'),
    ],
    status: AdventureStatus.completed,
    category: AdventureCategory.camping,
    difficulty: Difficulty.moderate,
    coverImage: '/api/placeholder/300/200',
    highlights: ['Canoe Lake', 'Portage Trail', 'Wildlife Spotting'],
    distance: '42 km paddling',
    elevation: 'N/A',
  ),
  Adventure(
    id: 5,
    title: 'Vancouver Island Cycling',
    location: 'Victoria, BC',
    date: '2024-08-30',
    duration: '1 day',
    rating: 0,
    photos: 0,
    participants: [
      Participant(id: 11, name: 'Tom Wilson', avatar: '/api/placeholder/40/40'),
    ],
    status: AdventureStatus.cancelled,
    category: AdventureCategory.cycling,
    difficulty: Difficulty.easy,
    coverImage: '/api/placeholder/300/200',
    highlights: [],
    distance: '25 km planned',
    elevation: '200m gain',
  ),
];

// Utility functions
IconData getCategoryIcon(AdventureCategory category) {
  switch (category) {
    case AdventureCategory.hiking:
    case AdventureCategory.climbing:
      return Icons.terrain;
    case AdventureCategory.camping:
    case AdventureCategory.cycling:
      return Icons.navigation;
    case AdventureCategory.photography:
      return Icons.camera_alt;
  }
}

Color getCategoryColor(AdventureCategory category) {
  switch (category) {
    case AdventureCategory.hiking:
      return const Color(0xFF228B22); // forest-green
    case AdventureCategory.camping:
      return const Color(0xFFFF8C00); // fox-orange
    case AdventureCategory.climbing:
      return const Color(0xFFD22B2B); // lucky-red
    case AdventureCategory.photography:
      return const Color(0xFF87CEEB); // sky-blue
    case AdventureCategory.cycling:
      return const Color(0xFFFFD700); // gold
  }
}

Color getDifficultyColor(Difficulty difficulty) {
  switch (difficulty) {
    case Difficulty.easy:
      return Colors.green;
    case Difficulty.moderate:
      return const Color(0xFFFF8C00); // fox-orange
    case Difficulty.hard:
      return const Color(0xFFD22B2B); // lucky-red
  }
}

Color getStatusColor(AdventureStatus status) {
  switch (status) {
    case AdventureStatus.completed:
      return Colors.green;
    case AdventureStatus.cancelled:
      return const Color(0xFFD22B2B); // lucky-red
    case AdventureStatus.ongoing:
      return const Color(0xFF87CEEB); // sky-blue
  }
}

String getDifficultyText(Difficulty difficulty) {
  switch (difficulty) {
    case Difficulty.easy:
      return 'easy';
    case Difficulty.moderate:
      return 'moderate';
    case Difficulty.hard:
      return 'hard';
  }
}

String getStatusText(AdventureStatus status) {
  switch (status) {
    case AdventureStatus.completed:
      return 'completed';
    case AdventureStatus.cancelled:
      return 'cancelled';
    case AdventureStatus.ongoing:
      return 'ongoing';
  }
}

String getCategoryText(AdventureCategory category) {
  switch (category) {
    case AdventureCategory.hiking:
      return 'hiking';
    case AdventureCategory.camping:
      return 'camping';
    case AdventureCategory.climbing:
      return 'climbing';
    case AdventureCategory.photography:
      return 'photography';
    case AdventureCategory.cycling:
      return 'cycling';
  }
}

class HistoryScreen extends StatefulWidget {
  final VoidCallback? onBack;

  const HistoryScreen({Key? key, this.onBack}) : super(key: key);

  @override
  _HistoryScreenState createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  String _searchQuery = '';
  String _selectedCategory = 'all';
  String _selectedYear = '2024';
  // Removed unused _activeTab field

  @override
  Widget build(BuildContext context) {
    final filteredAdventures = mockAdventures.where((adventure) {
      final matchesSearch = adventure.title.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          adventure.location.toLowerCase().contains(_searchQuery.toLowerCase());
      final matchesCategory = _selectedCategory == 'all' || getCategoryText(adventure.category) == _selectedCategory;
      final matchesYear = adventure.date.startsWith(_selectedYear);

      return matchesSearch && matchesCategory && matchesYear;
    }).toList();

    final completedAdventures = filteredAdventures.where((a) => a.status == AdventureStatus.completed).toList();
    
    final stats = {
      'totalAdventures': completedAdventures.length,
      'totalDistance': completedAdventures.fold(0.0, (sum, adv) {
        final distance = double.tryParse(adv.distance?.replaceAll(RegExp(r'[^\d.]'), '') ?? '0') ?? 0;
        return sum + distance;
      }),
      'totalPhotos': completedAdventures.fold(0, (sum, adv) => sum + adv.photos),
      'averageRating': completedAdventures.isNotEmpty
          ? completedAdventures.fold(0.0, (sum, adv) => sum + adv.rating) / completedAdventures.length
          : 0
    };

    return Scaffold(
      backgroundColor: const Color(0xFFF5F5F5), // earth-sand/10
      body: Column(
        children: [
          // Header
          Container(
            color: Colors.white,
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                // Back button and title
                Row(
                  children: [
                    IconButton(
                      icon: const Icon(Icons.arrow_back, color: Color(0xFF228B22)),
                      onPressed: widget.onBack,
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Adventure History',
                            style: TextStyle(
                              fontSize: 24,
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF228B22),
                            ),
                          ),
                          Text(
                            'Your journey through incredible adventures',
                            style: TextStyle(
                              fontSize: 14,
                              color: const Color(0xFF808080),
                            ),
                          ),
                        ],
                      ),
                    ),
                    ElevatedButton.icon(
                      onPressed: () {},
                      icon: const Icon(Icons.share, size: 16),
                      label: const Text('Share'),
                      style: ElevatedButton.styleFrom(
                        foregroundColor: const Color(0xFF228B22),
                        backgroundColor: Colors.transparent,
                        side: BorderSide(color: const Color(0xFF808080).withOpacity(0.5)),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                // Search and Filters
                Column(
                  children: [
                    // Search bar
                    TextField(
                      decoration: InputDecoration(
                        hintText: 'Search adventures or locations...',
                        prefixIcon: const Icon(Icons.search, color: Color(0xFF808080)),
                        filled: true,
                        fillColor: Colors.white,
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(8),
                          borderSide: BorderSide(color: const Color(0xFF808080).withOpacity(0.3)),
                        ),
                      ),
                      onChanged: (value) {
                        setState(() {
                          _searchQuery = value;
                        });
                      },
                    ),
                    const SizedBox(height: 12),

                    // Filters
                    Row(
                      children: [
                        // Category dropdown
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: _selectedCategory,
                            items: [
                              'All Categories',
                              'hiking',
                              'camping',
                              'climbing',
                              'photography',
                              'cycling'
                            ].map((String value) {
                              return DropdownMenuItem<String>(
                                value: value == 'All Categories' ? 'all' : value,
                                child: Text(value),
                              );
                            }).toList(),
                            onChanged: (value) {
                              setState(() {
                                _selectedCategory = value!;
                              });
                            },
                            decoration: InputDecoration(
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(8),
                                borderSide: BorderSide(color: const Color(0xFF808080).withOpacity(0.5)),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),

                        // Year dropdown
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: _selectedYear,
                            items: ['2024', '2023', '2022'].map((String value) {
                              return DropdownMenuItem<String>(
                                value: value,
                                child: Text(value),
                              );
                            }).toList(),
                            onChanged: (value) {
                              setState(() {
                                _selectedYear = value!;
                              });
                            },
                            decoration: InputDecoration(
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(8),
                                borderSide: BorderSide(color: const Color(0xFF808080).withOpacity(0.5)),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),

                        // More filters button
                        ElevatedButton.icon(
                          onPressed: () {},
                          icon: const Icon(Icons.filter_list, size: 16),
                          label: const Text('More'),
                          style: ElevatedButton.styleFrom(
                            foregroundColor: const Color(0xFF228B22),
                            backgroundColor: Colors.transparent,
                            side: BorderSide(color: const Color(0xFF808080).withOpacity(0.5)),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ],
            ),
          ),

          // Content
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  // Stats Overview
                  GridView.count(
                    crossAxisCount: 2,
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    children: [
                      _buildStatCard(
                        icon: Icons.terrain,
                        value: '${stats['totalAdventures']}',
                        label: 'Adventures',
                        color: const Color(0xFF228B22),
                      ),
                      _buildStatCard(
                        icon: Icons.navigation,
                        value: '${stats['totalDistance']!.toStringAsFixed(1)}km',
                        label: 'Distance',
                        color: const Color(0xFFFF8C00),
                      ),
                      _buildStatCard(
                        icon: Icons.camera_alt,
                        value: '${stats['totalPhotos']}',
                        label: 'Photos',
                        color: const Color(0xFF87CEEB),
                      ),
                      _buildStatCard(
                        icon: Icons.star,
                        value: stats['averageRating']!.toStringAsFixed(1),
                        label: 'Avg Rating',
                        color: const Color(0xFFFFD700),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),

                  // Adventures List
                  Column(
                    children: filteredAdventures.isNotEmpty
                        ? filteredAdventures.map((adventure) => _buildAdventureCard(adventure)).toList()
                        : [
                            Column(
                              children: [
                                Icon(Icons.terrain, size: 48, color: const Color(0xFF808080)),
                                const SizedBox(height: 12),
                                Text(
                                  'No adventures found',
                                  style: TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                    color: const Color(0xFF228B22),
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  _searchQuery.isNotEmpty
                                      ? 'Try adjusting your search or filters.'
                                      : 'Start your first adventure to see it here!',
                                  style: TextStyle(
                                    fontSize: 14,
                                    color: const Color(0xFF808080),
                                  ),
                                ),
                              ],
                            ),
                          ],
                  ),

                  // Load More button
                  if (filteredAdventures.isNotEmpty) ...[
                    const SizedBox(height: 24),
                    ElevatedButton.icon(
                      onPressed: () {},
                      icon: const Icon(Icons.expand_more),
                      label: const Text('Load More Adventures'),
                      style: ElevatedButton.styleFrom(
                        foregroundColor: const Color(0xFF228B22),
                        backgroundColor: Colors.transparent,
                        side: BorderSide(color: const Color(0xFF808080).withOpacity(0.5)),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard({required IconData icon, required String value, required String label, required Color color}) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(8),
        side: BorderSide(color: const Color(0xFF808080).withOpacity(0.3)),
      ),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 20, color: color),
            const SizedBox(height: 4),
            Text(
              value,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                color: const Color(0xFF808080),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAdventureCard(Adventure adventure) {
    final categoryIcon = getCategoryIcon(adventure.category);
    final categoryColor = getCategoryColor(adventure.category);

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(8),
        side: BorderSide(color: const Color(0xFF808080).withOpacity(0.3)),
      ),
      margin: const EdgeInsets.only(bottom: 16),
      child: InkWell(
        onTap: () {},
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Cover Image
              Stack(
                children: [
                  Container(
                    width: 80,
                    height: 80,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(8),
                      color: const Color(0xFFE0E0E0),
                    ),
                    child: Icon(Icons.image, color: const Color(0xFF808080)),
                  ),
                  Positioned(
                    top: 8,
                    left: 8,
                    child: Container(
                      width: 24,
                      height: 24,
                      decoration: BoxDecoration(
                        color: categoryColor,
                        shape: BoxShape.circle,
                      ),
                      child: Icon(categoryIcon, size: 12, color: Colors.white),
                    ),
                  ),
                  if (adventure.status != AdventureStatus.completed)
                    Positioned.fill(
                      child: Container(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(8),
                          color: Colors.black.withOpacity(0.4),
                        ),
                        child: Center(
                          child: Chip(
                            label: Text(
                              getStatusText(adventure.status).toUpperCase(),
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            backgroundColor: getStatusColor(adventure.status).withOpacity(0.8),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(width: 16),

              // Adventure Details
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Title and rating
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                adventure.title,
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: const Color(0xFF228B22),
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  Icon(Icons.location_on, size: 12, color: const Color(0xFF808080)),
                                  const SizedBox(width: 4),
                                  Expanded(
                                    child: Text(
                                      adventure.location,
                                      style: TextStyle(
                                        fontSize: 12,
                                        color: const Color(0xFF808080),
                                      ),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Chip(
                                    label: Text(
                                      getDifficultyText(adventure.difficulty),
                                      style: TextStyle(
                                        fontSize: 10,
                                        color: getDifficultyColor(adventure.difficulty),
                                      ),
                                    ),
                                    backgroundColor: getDifficultyColor(adventure.difficulty).withOpacity(0.2),
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                        if (adventure.status == AdventureStatus.completed)
                          Row(
                            children: [
                              Icon(Icons.star, size: 16, color: const Color(0xFFFFD700)),
                              const SizedBox(width: 2),
                              Text(
                                adventure.rating.toString(),
                                style: TextStyle(
                                  fontSize: 12,
                                  color: const Color(0xFF808080),
                                ),
                              ),
                            ],
                          ),
                      ],
                    ),
                    const SizedBox(height: 8),

                    // Date, duration, photos
                    Row(
                      children: [
                        Icon(Icons.calendar_today, size: 12, color: const Color(0xFF808080)),
                        const SizedBox(width: 4),
                        Text(
                          DateFormat('MMM d, yyyy').format(DateTime.parse(adventure.date)),
                          style: TextStyle(fontSize: 12, color: const Color(0xFF808080)),
                        ),
                        const SizedBox(width: 16),
                        Icon(Icons.access_time, size: 12, color: const Color(0xFF808080)),
                        const SizedBox(width: 4),
                        Text(adventure.duration, style: TextStyle(fontSize: 12, color: const Color(0xFF808080))),
                        if (adventure.photos > 0) ...[
                          const SizedBox(width: 16),
                          Icon(Icons.camera_alt, size: 12, color: const Color(0xFF808080)),
                          const SizedBox(width: 4),
                          Text('${adventure.photos}', style: TextStyle(fontSize: 12, color: const Color(0xFF808080))),
                        ],
                      ],
                    ),
                    const SizedBox(height: 8),

                    // Participants and download button
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Stack(
                              children: [
                                for (int i = 0; i < adventure.participants.length && i < 3; i++)
                                  Positioned(
                                    left: i * 16.0,
                                    child: CircleAvatar(
                                      radius: 12,
                                      backgroundColor: Colors.white,
                                      child: CircleAvatar(
                                        radius: 10,
                                        backgroundColor: const Color(0xFFE0E0E0),
                                        child: Text(
                                          adventure.participants[i].name.split(' ').map((n) => n[0]).join(),
                                          style: const TextStyle(fontSize: 8),
                                        ),
                                      ),
                                    ),
                                  ),
                                if (adventure.participants.length > 3)
                                  Positioned(
                                    left: 48.0,
                                    child: Container(
                                      width: 24,
                                      height: 24,
                                      decoration: BoxDecoration(
                                        color: const Color(0xFF808080),
                                        shape: BoxShape.circle,
                                        border: Border.all(color: Colors.white, width: 2),
                                      ),
                                      child: Center(
                                        child: Text(
                                          '+${adventure.participants.length - 3}',
                                          style: const TextStyle(fontSize: 10, color: Colors.white),
                                        ),
                                      ),
                                    ),
                                  ),
                              ],
                            ),
                            const SizedBox(width: 8),
                            Text(
                              '${adventure.participants.length} ${adventure.participants.length == 1 ? 'buddy' : 'buddies'}',
                              style: TextStyle(fontSize: 12, color: const Color(0xFF808080)),
                            ),
                          ],
                        ),
                        if (adventure.status == AdventureStatus.completed)
                          IconButton(
                            icon: Icon(Icons.download, size: 16, color: const Color(0xFFFF8C00)),
                            onPressed: () {},
                          ),
                      ],
                    ),

                    // Highlights
                    if (adventure.highlights.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 4,
                        runSpacing: 4,
                        children: [
                          for (int i = 0; i < adventure.highlights.length && i < 2; i++)
                            Chip(
                              label: Text(
                                adventure.highlights[i],
                                style: TextStyle(fontSize: 10, color: const Color(0xFF808080)),
                              ),
                              backgroundColor: Colors.transparent,
                              side: BorderSide(color: const Color(0xFF808080).withOpacity(0.5)),
                            ),
                          if (adventure.highlights.length > 2)
                            Chip(
                              label: Text(
                                '+${adventure.highlights.length - 2} more',
                                style: TextStyle(fontSize: 10, color: const Color(0xFF808080)),
                              ),
                              backgroundColor: Colors.transparent,
                              side: BorderSide(color: const Color(0xFF808080).withOpacity(0.5)),
                            ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}