import AuthGate from '@/components/AuthGate';
import BookmarkCollection from '@/components/BookmarkCollection';

export default function BookmarksPage() {
  return (
    <AuthGate>
      <BookmarkCollection />
    </AuthGate>
  );
}
