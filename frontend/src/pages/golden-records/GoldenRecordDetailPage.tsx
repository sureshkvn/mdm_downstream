import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { Loader2, AlertCircle, ClipboardList } from 'lucide-react';
import { goldenRecordsApi } from '@/api/golden-records';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DiffViewer } from '@/components/shared/DiffViewer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { formatDate, formatDateShort } from '@/lib/utils';
import type { GoldenPayload, PayloadRooftop, PayloadContact, PayloadOemRelationship, PayloadLicense, PayloadBankAccount } from '@/types';

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex py-2 border-b last:border-0">
      <dt className="w-48 text-sm font-medium text-muted-foreground shrink-0">{label}</dt>
      <dd className="text-sm flex-1">{value ?? <span className="text-muted-foreground italic">—</span>}</dd>
    </div>
  );
}

function RooftopTab({ payload }: { payload: GoldenPayload }) {
  const rooftops = Object.entries(payload.rooftops ?? {});
  if (rooftops.length === 0) return <p className="text-muted-foreground text-sm py-4">No rooftops recorded.</p>;

  return (
    <div className="space-y-4">
      {rooftops.map(([type, r]) => {
        const rooftop = r as PayloadRooftop;
        return (
          <Card key={type}>
            <CardHeader className="py-4">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{rooftop.name ?? type.replace('_', ' ')}</CardTitle>
                <Badge variant="outline" className="text-xs">{type.replace('_', ' ')}</Badge>
                <StatusBadge status={rooftop.status} />
              </div>
            </CardHeader>
            <CardContent>
              <dl>
                <InfoRow label="Phone" value={rooftop.phone} />
                <InfoRow label="Email" value={rooftop.email} />
                {rooftop.franchises && <InfoRow label="Franchises" value={rooftop.franchises.join(', ')} />}
                {rooftop.new_vehicle_capacity != null && <InfoRow label="New Vehicle Capacity" value={rooftop.new_vehicle_capacity} />}
                {rooftop.used_vehicle_capacity != null && <InfoRow label="Used Vehicle Capacity" value={rooftop.used_vehicle_capacity} />}
                {rooftop.service_bays != null && <InfoRow label="Service Bays" value={rooftop.service_bays} />}
                {rooftop.loaner_vehicles != null && <InfoRow label="Loaner Vehicles" value={rooftop.loaner_vehicles} />}
                {rooftop.warehouse_sq_ft != null && <InfoRow label="Warehouse Sq Ft" value={rooftop.warehouse_sq_ft?.toLocaleString()} />}
                {rooftop.parts_manager && <InfoRow label="Parts Manager" value={rooftop.parts_manager} />}
              </dl>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ContactsTab({ payload }: { payload: GoldenPayload }) {
  const contacts = Object.entries(payload.contacts ?? {});
  if (contacts.length === 0) return <p className="text-muted-foreground text-sm py-4">No contacts recorded.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {contacts.map(([role, c]) => {
        const contact = c as PayloadContact;
        return (
          <Card key={role}>
            <CardHeader className="py-3">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm">{contact.first_name} {contact.last_name}</CardTitle>
                {contact.is_primary && <Badge variant="secondary" className="text-xs">Primary</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">{role.replace(/_/g, ' ')}</p>
            </CardHeader>
            <CardContent className="pt-0">
              <dl>
                <InfoRow label="Title" value={contact.title} />
                <InfoRow label="Email" value={contact.email} />
                <InfoRow label="Phone" value={contact.phone} />
              </dl>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function OemTab({ payload }: { payload: GoldenPayload }) {
  const oems = payload.oem_relationships ?? [];
  if (oems.length === 0) return <p className="text-muted-foreground text-sm py-4">No OEM relationships recorded.</p>;

  return (
    <div className="rounded-lg border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted border-b">
          <tr>
            <th className="text-left p-3 font-medium text-muted-foreground">OEM Brand</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Franchise Code</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Type</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Contract Start</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Contract End</th>
          </tr>
        </thead>
        <tbody>
          {oems.map((oem: PayloadOemRelationship, i) => (
            <tr key={i} className="border-b">
              <td className="p-3 font-medium">{oem.oem_brand}</td>
              <td className="p-3 text-muted-foreground">{oem.franchise_code ?? '—'}</td>
              <td className="p-3">{oem.relationship_type}</td>
              <td className="p-3"><StatusBadge status={oem.status} /></td>
              <td className="p-3 text-muted-foreground">{formatDateShort(oem.contract_start_date)}</td>
              <td className="p-3 text-muted-foreground">{formatDateShort(oem.contract_end_date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LicensingTab({ payload }: { payload: GoldenPayload }) {
  const licenses = payload.licenses ?? [];
  if (licenses.length === 0) return <p className="text-muted-foreground text-sm py-4">No licenses recorded.</p>;

  return (
    <div className="space-y-3">
      {licenses.map((lic: PayloadLicense, i) => (
        <Card key={i}>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-medium text-sm">{lic.license_type.replace(/_/g, ' ')}</span>
              <StatusBadge status={lic.status} />
            </div>
            <dl>
              <InfoRow label="License Number" value={<span className="font-mono">{lic.license_number}</span>} />
              <InfoRow label="Issuing Authority" value={lic.issuing_authority} />
              <InfoRow label="Issue Date" value={formatDateShort(lic.issue_date)} />
              <InfoRow label="Expiry Date" value={
                <span className={lic.expiry_date && new Date(lic.expiry_date) < new Date() ? 'text-red-600' : ''}>
                  {formatDateShort(lic.expiry_date)}
                </span>
              } />
            </dl>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function BankingTab({ payload }: { payload: GoldenPayload }) {
  const accounts = payload.bank_accounts ?? [];
  if (accounts.length === 0) return <p className="text-muted-foreground text-sm py-4">No banking records recorded.</p>;

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground bg-muted px-3 py-2 rounded">
        Routing numbers are excluded from golden records per security policy.
      </p>
      {accounts.map((acct: PayloadBankAccount, i) => (
        <Card key={i}>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-medium text-sm">{acct.account_type.replace(/_/g, ' ')}</span>
              {acct.is_primary && <Badge variant="secondary" className="text-xs">Primary</Badge>}
            </div>
            <dl>
              <InfoRow label="Bank" value={acct.bank_name} />
              <InfoRow label="Account" value={<span className="font-mono">••••{acct.account_number_last4}</span>} />
            </dl>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function GoldenRecordDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: record, isLoading, error } = useQuery({
    queryKey: ['golden-record', id],
    queryFn: () => goldenRecordsApi.getById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="flex items-center gap-2 text-destructive py-8">
        <AlertCircle className="h-5 w-5" />
        <span>{(error as Error)?.message ?? 'Record not found'}</span>
      </div>
    );
  }

  const payload = record.payload as GoldenPayload;

  return (
    <div>
      <PageHeader
        title={record.dealershipLegalName}
        description={record.dealerGroupName ? `Part of ${record.dealerGroupName}` : 'Independent dealership'}
        breadcrumbs={[
          { label: 'Golden Records', to: '/golden-records' },
          { label: record.dealershipLegalName },
        ]}
        actions={
          <Link to={`/golden-records/${id}/audit`}>
            <Button variant="outline" size="sm">
              <ClipboardList className="h-4 w-4 mr-2" />
              Full Audit Trail
            </Button>
          </Link>
        }
      />

      {/* Meta strip */}
      <div className="flex items-center gap-4 mb-6 text-sm text-muted-foreground">
        <StatusBadge status={record.recordStatus} />
        <span className="font-mono bg-muted px-2 py-0.5 rounded text-xs">v{record.currentVersion}</span>
        <span>First seen: {formatDate(record.firstSeenAt)}</span>
        <span>Last changed: {formatDate(record.lastChangedAt)}</span>
        <span>Last processed: {formatDate(record.lastProcessedAt)}</span>
        <span className="font-mono text-xs text-muted-foreground/60">{record.sourceDealershipId}</span>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rooftops">Rooftops</TabsTrigger>
          <TabsTrigger value="contacts">Contacts</TabsTrigger>
          <TabsTrigger value="oem">OEM</TabsTrigger>
          <TabsTrigger value="licensing">Licensing</TabsTrigger>
          <TabsTrigger value="banking">Banking</TabsTrigger>
          <TabsTrigger value="versions">Version History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Dealership</CardTitle></CardHeader>
              <CardContent>
                <dl>
                  <InfoRow label="Legal Name" value={payload.dealership?.legal_name} />
                  <InfoRow label="DBA Name" value={payload.dealership?.dba_name} />
                  <InfoRow label="Phone" value={payload.dealership?.primary_phone} />
                  <InfoRow label="Email" value={payload.dealership?.primary_email} />
                  <InfoRow label="Website" value={payload.dealership?.website} />
                  <InfoRow label="Status" value={<StatusBadge status={payload.dealership?.status ?? ''} />} />
                </dl>
              </CardContent>
            </Card>

            {payload.dealer_group && (
              <Card>
                <CardHeader><CardTitle className="text-base">Dealer Group</CardTitle></CardHeader>
                <CardContent>
                  <dl>
                    <InfoRow label="Name" value={payload.dealer_group.name} />
                    <InfoRow label="Region" value={payload.dealer_group.region} />
                    <InfoRow label="Phone" value={payload.dealer_group.primary_phone} />
                    <InfoRow label="Email" value={payload.dealer_group.primary_email} />
                    <InfoRow label="Website" value={payload.dealer_group.website} />
                  </dl>
                </CardContent>
              </Card>
            )}

            {(payload.addresses ?? []).length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-base">Addresses</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {payload.addresses.map((addr, i) => (
                    <div key={i} className="pb-2 border-b last:border-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium">{addr.address_type.replace(/_/g, ' ')}</span>
                        {addr.is_primary && <Badge variant="secondary" className="text-xs">Primary</Badge>}
                      </div>
                      <p className="text-sm">
                        {addr.street1}{addr.street2 ? `, ${addr.street2}` : ''}<br />
                        {addr.city}, {addr.state} {addr.postal_code}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="rooftops">
          <RooftopTab payload={payload} />
        </TabsContent>

        <TabsContent value="contacts">
          <ContactsTab payload={payload} />
        </TabsContent>

        <TabsContent value="oem">
          <OemTab payload={payload} />
        </TabsContent>

        <TabsContent value="licensing">
          <LicensingTab payload={payload} />
        </TabsContent>

        <TabsContent value="banking">
          <BankingTab payload={payload} />
        </TabsContent>

        <TabsContent value="versions">
          <DiffViewer goldenRecordId={record.id} currentVersion={record.currentVersion} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
