import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Mail, Phone, Trash2, CheckCircle, XCircle, MessageSquare, RefreshCw } from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-700 border-yellow-300',
  confirmed: 'bg-green-500/20 text-green-700 border-green-300',
  completed: 'bg-blue-500/20 text-blue-700 border-blue-300',
  cancelled: 'bg-red-500/20 text-red-700 border-red-300',
};

const consultationTypes: Record<string, string> = {
  general: 'General Consultation',
  buying: 'Property Buying',
  selling: 'Property Selling',
  investment: 'Investment Advisory',
  legal: 'Legal Consultation',
  valuation: 'Property Valuation',
};

const BookingsManager = () => {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
  const [notesEditing, setNotesEditing] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    fetchBookings();
    const channel = supabase
      .channel('admin-bookings')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bookings' }, (payload) => {
        setBookings(prev => [payload.new as any, ...prev]);
        toast({ title: '📅 New Booking', description: `New consultation request from ${(payload.new as any).name}` });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchBookings = async () => {
    const { data } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
    if (data) setBookings(data);
  };

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('bookings').update({ status }).eq('id', id);
    fetchBookings();
    toast({ title: `Booking ${status}` });
  };

  const saveNotes = async (id: string) => {
    await supabase.from('bookings').update({ admin_notes: noteText }).eq('id', id);
    setNotesEditing(null);
    fetchBookings();
    toast({ title: 'Notes saved' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this booking?')) return;
    await supabase.from('bookings').delete().eq('id', id);
    fetchBookings();
  };

  const pending = bookings.filter(b => b.status === 'pending').length;

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">
          Bookings ({bookings.length})
          {pending > 0 && <Badge className="ms-2 bg-yellow-500/20 text-yellow-700">{pending} pending</Badge>}
        </h2>
        <Button variant="outline" size="sm" onClick={fetchBookings}><RefreshCw className="h-4 w-4 me-1" /> Refresh</Button>
      </div>
      <div className="space-y-4">
        {bookings.map(b => (
          <Card key={b.id} className={b.status === 'pending' ? 'border-yellow-300 dark:border-yellow-700' : ''}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h4 className="font-semibold text-lg">{b.name}</h4>
                    <Badge className={statusColors[b.status] || ''}>{b.status}</Badge>
                    <Badge variant="outline">{consultationTypes[b.consultation_type] || b.consultation_type}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2 flex-wrap">
                    <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {b.email}</span>
                    {b.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {b.phone}</span>}
                  </div>
                  <div className="flex items-center gap-4 text-sm mb-2 flex-wrap">
                    <span className="flex items-center gap-1 font-medium"><Calendar className="h-3.5 w-3.5 text-gold" /> {b.preferred_date}</span>
                    <span className="flex items-center gap-1 font-medium"><Clock className="h-3.5 w-3.5 text-gold" /> {b.preferred_time}</span>
                  </div>
                  {b.message && <p className="text-sm text-foreground bg-muted/50 rounded-lg p-3 mt-2">{b.message}</p>}

                  {/* Admin notes */}
                  <div className="mt-3">
                    {notesEditing === b.id ? (
                      <div className="flex gap-2">
                        <Textarea value={noteText} onChange={e => setNoteText(e.target.value)} rows={2} placeholder="Admin notes..." className="flex-1" />
                        <div className="flex flex-col gap-1">
                          <Button size="sm" onClick={() => saveNotes(b.id)} className="bg-gold text-primary">Save</Button>
                          <Button size="sm" variant="ghost" onClick={() => setNotesEditing(null)}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setNotesEditing(b.id); setNoteText(b.admin_notes || ''); }}
                        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        {b.admin_notes || 'Add notes...'}
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground mt-2">Submitted: {new Date(b.created_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  {b.status === 'pending' && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(b.id, 'confirmed')} className="text-green-600 border-green-300">
                        <CheckCircle className="h-4 w-4 me-1" /> Confirm
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(b.id, 'cancelled')} className="text-red-600 border-red-300">
                        <XCircle className="h-4 w-4 me-1" /> Cancel
                      </Button>
                    </>
                  )}
                  {b.status === 'confirmed' && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(b.id, 'completed')} className="text-blue-600 border-blue-300">
                      <CheckCircle className="h-4 w-4 me-1" /> Complete
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(b.id)} className="text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {bookings.length === 0 && (
          <Card><CardContent className="p-12 text-center text-muted-foreground">No bookings yet.</CardContent></Card>
        )}
      </div>
    </>
  );
};

export default BookingsManager;
