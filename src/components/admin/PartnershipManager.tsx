import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus, Trash2, Edit, Save, X, Eye, Users, FileText, CheckCircle,
  XCircle, Clock, DollarSign, Percent, ExternalLink
} from 'lucide-react';

interface PartnershipProperty {
  id: string;
  title_en: string;
  title_ar: string | null;
  type: string;
  location: string;
  country: string;
  total_price: number;
  currency: string;
  total_shares: number;
  available_shares: number;
  min_share_percent: number;
  max_share_percent: number;
  images: string[];
  status: string;
  created_at: string;
}

interface Application {
  id: string;
  property_id: string;
  full_name: string;
  country: string;
  whatsapp_number: string;
  email: string;
  share_percent: number;
  investment_amount: number;
  id_document_url: string | null;
  signature_url: string | null;
  notes: string | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
}

const emptyProperty = {
  title_en: '', title_ar: '', title_ru: '', title_de: '',
  description_en: '', description_ar: '', description_ru: '', description_de: '',
  type: 'property', location: '', country: '', total_price: 0, currency: 'USD',
  total_shares: 100, available_shares: 100, min_share_percent: 5, max_share_percent: 50,
  images: [] as string[], status: 'open',
};

const PartnershipManager = () => {
  const { toast } = useToast();
  const [properties, setProperties] = useState<PartnershipProperty[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [viewingApps, setViewingApps] = useState<string | null>(null);
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    fetchAll();
    const channel = supabase.channel('partnership-apps')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'partnership_applications' }, (payload) => {
        setApplications(prev => [payload.new as Application, ...prev]);
        toast({ title: '📋 New partnership application received!' });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchAll = async () => {
    const [{ data: props }, { data: apps }] = await Promise.all([
      supabase.from('partnership_properties').select('*').order('created_at', { ascending: false }),
      supabase.from('partnership_applications').select('*').order('created_at', { ascending: false }),
    ]);
    if (props) setProperties(props as PartnershipProperty[]);
    if (apps) setApplications(apps as Application[]);
  };

  const handleSaveProperty = async () => {
    if (!editing) return;
    const { id, created_at, updated_at, ...rest } = editing;
    try {
      if (id) {
        const { error } = await supabase.from('partnership_properties').update(rest).eq('id', id);
        if (error) throw error;
        toast({ title: 'Property updated' });
      } else {
        const { error } = await supabase.from('partnership_properties').insert(rest);
        if (error) throw error;
        toast({ title: 'Property added' });
      }
      setEditing(null);
      fetchAll();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (!confirm('Delete this partnership property?')) return;
    await supabase.from('partnership_properties').delete().eq('id', id);
    fetchAll();
  };

  const updateAppStatus = async (id: string, status: string, propertyId?: string, sharePercent?: number) => {
    await supabase.from('partnership_applications').update({
      status,
      admin_notes: adminNote || null,
    }).eq('id', id);

    // If approving, reduce available shares
    if (status === 'approved' && propertyId && sharePercent) {
      const prop = properties.find(p => p.id === propertyId);
      if (prop) {
        const newAvailable = Math.max(0, prop.available_shares - sharePercent);
        await supabase.from('partnership_properties').update({
          available_shares: newAvailable,
          status: newAvailable <= 0 ? 'completed' : 'open',
        }).eq('id', propertyId);
      }
    }

    setAdminNote('');
    toast({ title: `Application ${status}` });
    fetchAll();
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500/20 text-yellow-700',
    approved: 'bg-green-500/20 text-green-700',
    rejected: 'bg-red-500/20 text-red-700',
    open: 'bg-green-500/20 text-green-700',
    completed: 'bg-blue-500/20 text-blue-700',
    closed: 'bg-gray-500/20 text-gray-700',
  };

  const propertyApps = viewingApps ? applications.filter(a => a.property_id === viewingApps) : [];
  const viewingProp = viewingApps ? properties.find(p => p.id === viewingApps) : null;

  // Editing Form
  if (editing) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{editing.id ? 'Edit Partnership Property' : 'Add Partnership Property'}</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => setEditing(null)}><X className="h-4 w-4" /></Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Title (EN) *</Label><Input value={editing.title_en} onChange={e => setEditing({ ...editing, title_en: e.target.value })} /></div>
            <div><Label>Title (AR)</Label><Input value={editing.title_ar || ''} onChange={e => setEditing({ ...editing, title_ar: e.target.value })} /></div>
            <div><Label>Title (RU)</Label><Input value={editing.title_ru || ''} onChange={e => setEditing({ ...editing, title_ru: e.target.value })} /></div>
            <div><Label>Title (DE)</Label><Input value={editing.title_de || ''} onChange={e => setEditing({ ...editing, title_de: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Description (EN)</Label><Textarea value={editing.description_en || ''} onChange={e => setEditing({ ...editing, description_en: e.target.value })} rows={2} /></div>
            <div><Label>Description (AR)</Label><Textarea value={editing.description_ar || ''} onChange={e => setEditing({ ...editing, description_ar: e.target.value })} rows={2} /></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label>Type *</Label>
              <select value={editing.type} onChange={e => setEditing({ ...editing, type: e.target.value })} className="w-full h-10 rounded-md border border-input bg-background px-3">
                <option value="property">Property</option>
                <option value="villa">Villa</option>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="land">Land</option>
              </select>
            </div>
            <div><Label>Location *</Label><Input value={editing.location} onChange={e => setEditing({ ...editing, location: e.target.value })} /></div>
            <div><Label>Country *</Label><Input value={editing.country} onChange={e => setEditing({ ...editing, country: e.target.value })} /></div>
            <div>
              <Label>Status</Label>
              <select value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })} className="w-full h-10 rounded-md border border-input bg-background px-3">
                <option value="open">Open</option>
                <option value="completed">Completed</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div><Label>Total Price *</Label><Input type="number" value={editing.total_price} onChange={e => setEditing({ ...editing, total_price: Number(e.target.value) })} /></div>
            <div><Label>Currency</Label><Input value={editing.currency} onChange={e => setEditing({ ...editing, currency: e.target.value })} /></div>
            <div><Label>Available %</Label><Input type="number" value={editing.available_shares} onChange={e => setEditing({ ...editing, available_shares: Number(e.target.value) })} /></div>
            <div><Label>Min %</Label><Input type="number" value={editing.min_share_percent} onChange={e => setEditing({ ...editing, min_share_percent: Number(e.target.value) })} /></div>
            <div><Label>Max %</Label><Input type="number" value={editing.max_share_percent} onChange={e => setEditing({ ...editing, max_share_percent: Number(e.target.value) })} /></div>
          </div>
          {/* Images */}
          <div>
            <Label>Images</Label>
            <div className="flex gap-2 mt-1">
              <Input placeholder="Image URL" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
              <Button type="button" variant="outline" onClick={() => { if (imageUrl) { setEditing({ ...editing, images: [...(editing.images || []), imageUrl] }); setImageUrl(''); } }}>Add</Button>
            </div>
            {editing.images?.length > 0 && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {editing.images.map((img: string, i: number) => (
                  <div key={i} className="relative w-20 h-20 rounded overflow-hidden border">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => setEditing({ ...editing, images: editing.images.filter((_: any, idx: number) => idx !== i) })} className="absolute top-0 end-0 bg-red-500 text-white p-0.5 rounded-bl"><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Button onClick={handleSaveProperty} className="bg-gold hover:bg-gold-dark text-primary">
            <Save className="h-4 w-4 me-2" /> Save
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Viewing Applications for a specific property
  if (viewingApps && viewingProp) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">Applications for: {viewingProp.title_en}</h3>
            <p className="text-sm text-muted-foreground">
              Available: {viewingProp.available_shares}% | Total: {viewingProp.currency} {viewingProp.total_price.toLocaleString()}
            </p>
          </div>
          <Button variant="outline" onClick={() => setViewingApps(null)}>← Back</Button>
        </div>

        {propertyApps.length === 0 ? (
          <Card><CardContent className="py-10 text-center text-muted-foreground">No applications yet</CardContent></Card>
        ) : (
          <div className="space-y-4">
            {propertyApps.map(app => (
              <Card key={app.id} className="overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                    <div>
                      <h4 className="font-bold text-lg">{app.full_name}</h4>
                      <p className="text-sm text-muted-foreground">{app.email} | {app.whatsapp_number}</p>
                      <p className="text-sm text-muted-foreground">{app.country} | {new Date(app.created_at).toLocaleDateString()}</p>
                    </div>
                    <Badge className={statusColors[app.status] || ''}>
                      {app.status === 'pending' && <Clock className="h-3 w-3 me-1" />}
                      {app.status === 'approved' && <CheckCircle className="h-3 w-3 me-1" />}
                      {app.status === 'rejected' && <XCircle className="h-3 w-3 me-1" />}
                      {app.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div className="bg-muted/50 rounded-lg p-3 text-center">
                      <Percent className="h-4 w-4 mx-auto mb-1 text-gold" />
                      <p className="font-bold text-lg">{app.share_percent}%</p>
                      <p className="text-xs text-muted-foreground">Share</p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3 text-center">
                      <DollarSign className="h-4 w-4 mx-auto mb-1 text-gold" />
                      <p className="font-bold text-lg">{viewingProp.currency} {app.investment_amount.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">Amount</p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3 text-center">
                      <FileText className="h-4 w-4 mx-auto mb-1 text-blue-500" />
                      {app.id_document_url ? (
                        <a href={app.id_document_url} target="_blank" rel="noreferrer" className="text-blue-500 text-sm underline flex items-center justify-center gap-1">View ID <ExternalLink className="h-3 w-3" /></a>
                      ) : <p className="text-sm text-muted-foreground">No ID</p>}
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3 text-center">
                      <FileText className="h-4 w-4 mx-auto mb-1 text-purple-500" />
                      {app.signature_url ? (
                        <a href={app.signature_url} target="_blank" rel="noreferrer" className="text-purple-500 text-sm underline flex items-center justify-center gap-1">Signature <ExternalLink className="h-3 w-3" /></a>
                      ) : <p className="text-sm text-muted-foreground">No Signature</p>}
                    </div>
                  </div>

                  {app.notes && <p className="text-sm bg-muted/30 p-3 rounded mb-3"><strong>Notes:</strong> {app.notes}</p>}
                  {app.admin_notes && <p className="text-sm bg-blue-50 p-3 rounded mb-3"><strong>Admin Notes:</strong> {app.admin_notes}</p>}

                  {app.status === 'pending' && (
                    <div className="space-y-3 border-t pt-3">
                      <Input placeholder="Admin notes (optional)" value={adminNote} onChange={e => setAdminNote(e.target.value)} />
                      <div className="flex gap-2">
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => updateAppStatus(app.id, 'approved', app.property_id, app.share_percent)}>
                          <CheckCircle className="h-4 w-4 me-1" /> Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => updateAppStatus(app.id, 'rejected')}>
                          <XCircle className="h-4 w-4 me-1" /> Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Properties List
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold">Partnership Properties</h3>
        <Button onClick={() => setEditing({ ...emptyProperty })} className="bg-gold hover:bg-gold-dark text-primary">
          <Plus className="h-4 w-4 me-2" /> Add Property
        </Button>
      </div>

      {properties.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-muted-foreground">No partnership properties yet. Add one to get started.</CardContent></Card>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Applications</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {properties.map(p => {
                const appCount = applications.filter(a => a.property_id === p.id).length;
                const pendingCount = applications.filter(a => a.property_id === p.id && a.status === 'pending').length;
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-medium">{p.title_en}</div>
                      <div className="text-xs text-muted-foreground">{p.location}, {p.country}</div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{p.type}</Badge></TableCell>
                    <TableCell className="font-bold">{p.currency} {p.total_price.toLocaleString()}</TableCell>
                    <TableCell>{p.available_shares}%</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => setViewingApps(p.id)} className="relative">
                        <Users className="h-4 w-4 me-1" /> {appCount}
                        {pendingCount > 0 && (
                          <span className="absolute -top-1 -end-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{pendingCount}</span>
                        )}
                      </Button>
                    </TableCell>
                    <TableCell><Badge className={statusColors[p.status] || ''}>{p.status}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setEditing({ ...p })}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteProperty(p.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default PartnershipManager;
