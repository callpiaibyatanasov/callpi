import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const KEY_COPIED = 'callpi_forwarding_copied';
const KEY_CELEBRATED = 'callpi_first_call_celebrated';

export function useActivationState() {
  const [forwardingCopied, setForwardingCopied] = useState(false);
  const [firstCallCelebrated, setFirstCallCelebrated] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void AsyncStorage.multiGet([KEY_COPIED, KEY_CELEBRATED]).then((pairs) => {
      setForwardingCopied(pairs[0][1] === '1');
      setFirstCallCelebrated(pairs[1][1] === '1');
      setReady(true);
    });
  }, []);

  const markForwardingCopied = useCallback(async () => {
    await AsyncStorage.setItem(KEY_COPIED, '1');
    setForwardingCopied(true);
  }, []);

  const markFirstCallCelebrated = useCallback(async () => {
    await AsyncStorage.setItem(KEY_CELEBRATED, '1');
    setFirstCallCelebrated(true);
  }, []);

  return {
    ready,
    forwardingCopied,
    firstCallCelebrated,
    markForwardingCopied,
    markFirstCallCelebrated,
  };
}
