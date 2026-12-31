import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  BotanicalWrapId,
  BouquetPlacement,
  RibbonBowStyleId,
  SavedGreetingCard,
  WaxSealColorId,
  WizardingPassport,
} from '@/src/types/wizarding';
import { auth, db, generateSafeId, handleFirestoreError, OperationType } from '@/src/lib/firebase';

export type SharedGiftKind = 'howler' | 'bouquet' | 'card' | 'owlery';

export interface HowlerGiftPayload {
  roast: string;
}

export interface BouquetGiftPayload {
  placements: BouquetPlacement[];
  wrap: BotanicalWrapId;
  ribbon: WaxSealColorId;
  bowStyle: RibbonBowStyleId;
  tissueLiner: boolean;
  title: string;
  note: string;
}

export interface CardGiftPayload {
  headline: string;
  recipient: string;
  sender: string;
  message: string;
  address?: string;
  salutation?: string;
  signoff?: string;
  themeId: SavedGreetingCard['themeId'];
  inkStyle: 'emerald' | 'sepia' | 'house';
  sealColor: WaxSealColorId;
  includeBouquet: boolean;
  bouquet?: BouquetGiftPayload;
}

export interface OwleryGiftPayload {
  title: string;
  message: string;
  recipient: string;
  sender: string;
  sealColor: WaxSealColorId;
}

export interface SharedGiftRecord {
  id: string;
  kind: SharedGiftKind;
  title: string;
  senderName: string;
  senderUid: string;
  recipientName: string;
  sealColor: WaxSealColorId;
  payloadJson: string;
  createdAtMs: number;
}

export function buildGiftShareUrl(id: string): string {
  return `${window.location.origin}${window.location.pathname}?gift=${encodeURIComponent(id)}`;
}

export async function createSharedGift(input: {
  kind: SharedGiftKind;
  title: string;
  senderName: string;
  recipientName: string;
  sealColor: WaxSealColorId;
  payload: HowlerGiftPayload | BouquetGiftPayload | CardGiftPayload | OwleryGiftPayload;
}): Promise<{ id: string; url: string }> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in required to create a shareable link.');
  }
  const id = generateSafeId(input.kind);
  const payloadJson = JSON.stringify(input.payload);
  if (payloadJson.length > 24000) {
    throw new Error('Gift payload is too large to share.');
  }
  const path = `sharedGifts/${id}`;
  try {
    await setDoc(doc(db, 'sharedGifts', id), {
      kind: input.kind,
      title: (input.title.trim() || 'A Magical Gift').slice(0, 80),
      senderName: (input.senderName.trim() || user.displayName || 'Hogwarts Student').slice(0, 48),
      senderUid: user.uid,
      recipientName: (input.recipientName.trim() || 'A Dear Friend').slice(0, 48),
      sealColor: input.sealColor,
      payloadJson,
      createdAt: serverTimestamp(),
    });
    return { id, url: buildGiftShareUrl(id) };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSharedGift(id: string): Promise<SharedGiftRecord | null> {
  const clean = id.trim();
  if (!clean) return null;
  const path = `sharedGifts/${clean}`;
  try {
    const snap = await getDoc(doc(db, 'sharedGifts', clean));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      kind: data.kind as SharedGiftKind,
      title: String(data.title || 'Magical Gift'),
      senderName: String(data.senderName || 'A Friend'),
      senderUid: String(data.senderUid || ''),
      recipientName: String(data.recipientName || 'You'),
      sealColor: (data.sealColor as WaxSealColorId) || 'crimson',
      payloadJson: String(data.payloadJson || '{}'),
      createdAtMs: data.createdAt?.toMillis?.() ?? 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listMySharedGifts(uid: string): Promise<SharedGiftRecord[]> {
  try {
    const q = query(
      collection(db, 'sharedGifts'),
      where('senderUid', '==', uid),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          kind: data.kind as SharedGiftKind,
          title: String(data.title || 'Magical Gift'),
          senderName: String(data.senderName || 'You'),
          senderUid: String(data.senderUid || uid),
          recipientName: String(data.recipientName || 'A Friend'),
          sealColor: (data.sealColor as WaxSealColorId) || 'crimson',
          payloadJson: String(data.payloadJson || '{}'),
          createdAtMs: data.createdAt?.toMillis?.() ?? 0,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'sharedGifts');
  }
}

export async function deleteSharedGift(id: string): Promise<void> {
  const path = `sharedGifts/${id}`;
  try {
    await deleteDoc(doc(db, 'sharedGifts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCloudPassport(uid: string): Promise<Partial<WizardingPassport> | null> {
  const path = `users/${uid}/passport/main`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'passport', 'main'));
    if (!snap.exists()) return null;
    const raw = String(snap.data().passportJson || '');
    if (!raw) return null;
    return JSON.parse(raw) as Partial<WizardingPassport>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudPassport(uid: string, passport: WizardingPassport): Promise<void> {
  const path = `users/${uid}/passport/main`;
  let json = JSON.stringify(passport);
  // Keep safely inside the 60KB Firestore rule ceiling if a user creates many bouquets
  if (json.length > 58000) {
    const trimmed: WizardingPassport = {
      ...passport,
      bouquets: passport.bouquets.slice(0, 8),
      greetingCards: passport.greetingCards.slice(0, 8),
      owleryLetters: passport.owleryLetters.slice(0, 12),
    };
    json = JSON.stringify(trimmed);
  }
  try {
    await setDoc(doc(db, 'users', uid, 'passport', 'main'), {
      ownerUid: uid,
      passportJson: json,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
