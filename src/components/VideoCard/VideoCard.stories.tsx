/**
 * VideoCard Component Stories
 *
 * Example feature component showing:
 * - Default state with video metadata
 * - Loading state (skeleton)
 * - Error state (failed thumbnail)
 * - Edge cases (long title, missing thumbnail)
 *
 * This demonstrates Storybook for domain-specific components.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { View, Text, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';

/**
 * Video metadata type
 */
interface Video {
  id: string;
  title: string;
  duration: number; // seconds
  thumbnail?: string;
}

/**
 * VideoCard props
 */
interface VideoCardProps {
  /** Video metadata to display */
  video?: Video;
  /** Loading state */
  isLoading?: boolean;
  /** Error state */
  hasError?: boolean;
  /** Press handler */
  onPress?: (video: Video) => void;
}

/**
 * Format duration from seconds to HH:MM:SS or MM:SS
 */
function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Example VideoCard component for demonstration.
 * In production, import your actual VideoCard component.
 */
function VideoCard({ video, isLoading = false, hasError = false, onPress }: VideoCardProps) {
  // Loading skeleton
  if (isLoading) {
    return (
      <View style={styles.card} accessibilityLabel="Loading video">
        <View style={[styles.thumbnail, styles.skeleton]}>
          <ActivityIndicator color="#666" />
        </View>
        <View style={styles.content}>
          <View style={[styles.skeletonText, { width: '80%' }]} />
          <View style={[styles.skeletonText, { width: '30%', marginTop: 8 }]} />
        </View>
      </View>
    );
  }

  // Error state
  if (hasError || !video) {
    return (
      <View style={styles.card} accessibilityLabel="Failed to load video">
        <View style={[styles.thumbnail, styles.errorThumbnail]}>
          <Text style={styles.errorIcon}>!</Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.errorText}>Failed to load video</Text>
          <Text style={styles.errorHint}>Tap to retry</Text>
        </View>
      </View>
    );
  }

  // Default state
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(video)}
      accessibilityRole="button"
      accessibilityLabel={`Play ${video.title}, ${formatDuration(video.duration)}`}
    >
      {video.thumbnail ? (
        <Image
          source={{ uri: video.thumbnail }}
          style={styles.thumbnail}
          accessibilityLabel="Video thumbnail"
        />
      ) : (
        <View style={[styles.thumbnail, styles.placeholderThumbnail]}>
          <Text style={styles.placeholderIcon}>Video</Text>
        </View>
      )}

      <View style={styles.durationBadge}>
        <Text style={styles.durationText}>{formatDuration(video.duration)}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {video.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 44, // Accessibility: minimum touch target
  },
  thumbnail: {
    width: '100%',
    height: 180,
    backgroundColor: '#f0f0f0',
  },
  skeleton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  skeletonText: {
    height: 16,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
  },
  placeholderThumbnail: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e0e0e0',
  },
  placeholderIcon: {
    fontSize: 24,
    color: '#999',
  },
  errorThumbnail: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffebee',
  },
  errorIcon: {
    fontSize: 32,
    color: '#d32f2f',
    fontWeight: 'bold',
  },
  durationBadge: {
    position: 'absolute',
    right: 8,
    bottom: 68,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    lineHeight: 22,
  },
  errorText: {
    fontSize: 14,
    color: '#d32f2f',
    fontWeight: '600',
  },
  errorHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});

/**
 * Story metadata
 */
const meta: Meta<typeof VideoCard> = {
  title: 'Features/VideoCard',
  component: VideoCard,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    isLoading: {
      control: 'boolean',
      description: 'Shows loading skeleton',
    },
    hasError: {
      control: 'boolean',
      description: 'Shows error state',
    },
    onPress: {
      action: 'pressed',
      description: 'Called when card is pressed',
    },
  },
};

export default meta;
type Story = StoryObj<typeof VideoCard>;

/**
 * Default video card with full metadata.
 */
export const Default: Story = {
  args: {
    video: {
      id: '1',
      title: 'Breaking News: Major Development in Global Markets',
      duration: 245, // 4:05
      thumbnail: 'https://picsum.photos/400/225',
    },
  },
};

/**
 * Loading state - skeleton while fetching.
 */
export const Loading: Story = {
  args: {
    isLoading: true,
  },
};

/**
 * Error state - failed to load video.
 */
export const Error: Story = {
  args: {
    hasError: true,
  },
};

/**
 * Long title - tests text truncation.
 */
export const LongTitle: Story = {
  args: {
    video: {
      id: '2',
      title: 'This is an extremely long video title that should be truncated after two lines to prevent the card from becoming too tall and disrupting the layout',
      duration: 3661, // 1:01:01
      thumbnail: 'https://picsum.photos/400/225',
    },
  },
};

/**
 * Missing thumbnail - placeholder shown.
 */
export const NoThumbnail: Story = {
  args: {
    video: {
      id: '3',
      title: 'Video Without Thumbnail',
      duration: 120,
      thumbnail: undefined,
    },
  },
};

/**
 * Short video - brief clip.
 */
export const ShortVideo: Story = {
  args: {
    video: {
      id: '4',
      title: 'Quick Update',
      duration: 45, // 0:45
      thumbnail: 'https://picsum.photos/400/225',
    },
  },
};

/**
 * Long video - full program.
 */
export const LongVideo: Story = {
  args: {
    video: {
      id: '5',
      title: 'Documentary: The Future of Technology',
      duration: 7200, // 2:00:00
      thumbnail: 'https://picsum.photos/400/225',
    },
  },
};

/**
 * All states - comparison view.
 */
export const AllStates: Story = {
  render: () => (
    <View style={{ gap: 16 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: '#666' }}>Default</Text>
      <VideoCard
        video={{
          id: '1',
          title: 'Breaking News',
          duration: 245,
          thumbnail: 'https://picsum.photos/400/225',
        }}
        onPress={() => {}}
      />

      <Text style={{ fontSize: 14, fontWeight: '600', color: '#666', marginTop: 16 }}>Loading</Text>
      <VideoCard isLoading onPress={() => {}} />

      <Text style={{ fontSize: 14, fontWeight: '600', color: '#666', marginTop: 16 }}>Error</Text>
      <VideoCard hasError onPress={() => {}} />
    </View>
  ),
};
