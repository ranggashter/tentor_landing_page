// content/content.ts
import { API_BASE } from '../auth/auth';

export type Content = {
  hero?: { title?: string; subtitle?: string; ctaText?: string; imageUrl?: string; imagePath?: string; brandName?: string; highlightCountText?: string };
  benefits?: Array<{ title?: string; description?: string; icon?: string; iconLabel?: string }>;
  teachingFields?: Array<{ title?: string; description?: string; icon?: string; iconLabel?: string }>;
  studentLevels?: Array<{ title?: string; description?: string; icon?: 'Baby' | 'School' | 'Users2' | 'GraduationCap'; iconLabel?: string; color?: string }>;
  howToJoin?: { steps?: Array<{ title?: string; description?: string }> };
  testimonials?: Array<{ name?: string; role?: string; text?: string; image?: string; imagePath?: string }>;
  registration?: { title?: string; description?: string };
  footer?: { text?: string; links?: Array<{ label: string; href: string }> };
};

export async function fetchContent(): Promise<Content> {
  try {
    console.log('Fetching content from:', `${API_BASE}/api/content`);
    const res = await fetch(`${API_BASE}/api/content`, { 
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!res.ok) {
      const errorText = await res.text();
      console.error('Fetch content failed:', res.status, errorText);
      throw new Error(`Failed to fetch content: ${res.status} ${errorText}`);
    }
    
    const data = await res.json();
    console.log('Content fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in fetchContent:', error);
    throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function updateContent(partial: Content): Promise<void> {
  try {
    console.log('Updating content to:', partial);
    const url = `${API_BASE}/api/content`;
    console.log('Sending to URL:', url);
    
    const res = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(partial),
    });
    
    if (!res.ok) {
      const errorText = await res.text();
      console.error('Update content failed:', res.status, errorText);
      throw new Error(`Failed to update content: ${res.status} ${errorText}`);
    }
    
    console.log('Content updated successfully');
  } catch (error) {
    console.error('Error in updateContent:', error);
    throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}