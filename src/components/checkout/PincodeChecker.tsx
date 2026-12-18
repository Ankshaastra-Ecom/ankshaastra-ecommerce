import React, { useState, useEffect } from 'react';
import { MapPin, Truck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CUSTOM_ORDER_NOTE, DOMESTIC_DELIVERY, isValidIndianPincode } from '@/lib/delivery';

interface PincodeCheckerProps { onPincodeVerified?: (pincode: string, isServiceable: boolean) => void; defaultPincode?: string; compact?: boolean; }
export default function PincodeChecker({ onPincodeVerified, defaultPincode = '', compact = false }: PincodeCheckerProps) {
  const [pincode, setPincode] = useState(defaultPincode);
  const [checked, setChecked] = useState(false);
  useEffect(() => { setPincode(defaultPincode); setChecked(false); }, [defaultPincode]);
  const valid = isValidIndianPincode(pincode);
  return <section aria-label="Delivery estimate" className={compact ? 'space-y-2' : 'bg-muted/30 rounded-xl p-4 border border-border'}>
    {!compact && <h3 className="font-medium flex items-center gap-2 mb-3"><Truck className="w-5 h-5 text-primary" />Check Your PIN Code</h3>}
    <div className="flex gap-2"><div className="relative flex-1"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input aria-label="Indian PIN code" inputMode="numeric" value={pincode} onChange={e => { const next = e.target.value.replace(/\D/g, '').slice(0, 6); setPincode(next); setChecked(false); onPincodeVerified?.(next, false); }} placeholder="Enter 6-digit PIN code" className="pl-10 min-h-11" maxLength={6} /></div><Button type="button" variant="outline" className="min-h-11" disabled={pincode.length !== 6} onClick={() => { setChecked(true); onPincodeVerified?.(pincode, valid); }}>Check</Button></div>
    {checked && <div role="status" className="mt-3 text-xs leading-relaxed">{valid ? <><p className="font-medium text-primary">PIN code format verified · Free PAN India shipping</p><p className="text-muted-foreground">Dispatch within 4 business days. Estimated delivery: {DOMESTIC_DELIVERY}. {CUSTOM_ORDER_NOTE} This is a general estimate, not a courier availability check.</p></> : <p className="text-destructive">Enter a valid 6-digit Indian PIN code (not starting with 0).</p>}</div>}
  </section>;
}
