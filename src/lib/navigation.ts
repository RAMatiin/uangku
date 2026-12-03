import { router } from 'expo-router';

export function goHome() {
  router.dismissTo('/');
}

export function goBackOrHome() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
