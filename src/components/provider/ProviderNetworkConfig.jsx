import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { getAll, create, update, remove, seedIfEmpty } from '../../services/LocalStorageRepository';
import { maskPII } from '../../utils/PIIMaskingUtil';
import { trapFocus, restoreFocus, generateAriaId, announceToScreenReader } from '../../utils/AccessibilityHelper';

const SPECIALTIES = [
  'Cardiology',
  'Endocrinology',
  'Pulmonology',
  'Nephrology',
  'Psychiatry',
  'Neurology',
  'Primary Care',
  'Internal Medicine',
];

const NETWORK_STATUSES = ['In-Network', 'Out-of-Network'];

const DEFAULT_PROVIDERS = [
  { providerId: 'PRV-001', name: 'Dr. Sarah Chen', npi: '1234567890', specialty: 'Cardiology', contractId: 'CTR-1001', networkStatus: 'In-Network', contractStatus: 'Active' },
  { providerId: 'PRV-002', name: 'Dr. James Rodriguez', npi: '2345678901', specialty: 'Endocrinology', contractId: 'CTR-1002', networkStatus: 'In-Network', contractStatus: 'Active' },
  { providerId: 'PRV-003', name: 'Dr. Emily Watson', npi: '3456789012', specialty: 'Pulmonology', contractId: 'CTR-1003', networkStatus: 'In-Network', contractStatus: 'Active' },
  { providerId: 'PRV-004', name: 'Dr. Michael Park', npi: '4567890123', specialty: 'Nephrology', contractId: 'CTR-1004', networkStatus: 'In-Network', contractStatus: 'Active' },
  { providerId: 'PRV-005', name: 'Dr. Lisa Thompson', npi: '5678901234', specialty: 'Psychiatry', contractId: 'CTR-1005', networkStatus: 'In-Network', contractStatus: 'Active' },
  { providerId: 'PRV-006', name: 'Dr. Robert Kim', npi: '6789012345', specialty: 'Neurology', contractId: 'CTR-1006', networkStatus: 'In-Network', contractStatus: 'Active' },
  { providerId: 'PRV-007', name: 'Dr. Maria Garcia', npi: '7890123456', specialty: 'Primary Care', contractId: 'CTR-1007', networkStatus: 'In-Network', contractStatus: 'Active' },
  { providerId: 'PRV-008', name: 'Dr. David Nguyen', npi: '8901234567', specialty: 'Internal Medicine', contractId: 'CTR-1008', networkStatus: 'Out-of-Network', contractStatus: 'Pending' },
];

const PAGE_SIZE = 10;

function maskNPI(npi) {
  if (!npi) return 'N/A';
  const str = String(npi);
  if (str.length < 4) return 'N/A';
  return '******' + str.slice(-4);
}

export default function ProviderNetworkConfig() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [networkFilter, setNetworkFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState(null);
  const [formData, setFormData] = useState({
    providerId: '',
    name: '',
    npi: '',
    specialty: 'Primary Care',
    contractId: '',
    networkStatus: 'In-Network',
    contractStatus: 'Active',
  });
  const [formErrors, setFormErrors] = useState({});
  const [toast, setToast] = useState(null);

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  const titleId = useMemo(() => generateAriaId('provider-modal'), []);

  const loadProviders = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const result = seedIfEmpty('providers', DEFAULT_PROVIDERS);
      if (!result.success) {
        setError(result.error || 'Failed to load providers.');
        setProviders([]);
      } else {
        setProviders(result.data || getAll('providers'));
      }
    } catch (err) {
      setError('An unexpected error occurred while loading providers.');
      setProviders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  const filtered = useMemo(() => {
    let list = providers;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.providerId.toLowerCase().includes(q) ||
          p.specialty.toLowerCase().includes(q)
      );
    }
    if (specialtyFilter) {
      list = list.filter((p) => p.specialty === specialtyFilter);
    }
    if (networkFilter) {
      list = list.filter((p) => p.networkStatus === networkFilter);
    }
    return list;
  }, [providers, search, specialtyFilter, networkFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const openAddModal = useCallback(() => {
    setEditingProvider(null);
    setFormData({
      providerId: '',
      name: '',
      npi: '',
      specialty: 'Primary Care',
      contractId: '',
      networkStatus: 'In-Network',
      contractStatus: 'Active',
    });
    setFormErrors({});
    previousFocusRef.current = document.activeElement;
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((provider) => {
    setEditingProvider(provider);
    setFormData({
      providerId: provider.providerId || '',
      name: provider.name || '',
      npi: provider.npi || '',
      specialty: provider.specialty || 'Primary Care',
      contractId: provider.contractId || '',
      networkStatus: provider.networkStatus || 'In-Network',
      contractStatus: provider.contractStatus || 'Active',
    });
    setFormErrors({});
    previousFocusRef.current = document.activeElement;
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditingProvider(null);
    restoreFocus(previousFocusRef.current);
    previousFocusRef.current = null;
  }, []);

  useEffect(() => {
    if (modalOpen && modalRef.current) {
      const cleanup = trapFocus(modalRef.current);
      return () => {
        if (cleanup) cleanup();
      };
    }
  }, [modalOpen]);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape' && modalOpen) {
        closeModal();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [modalOpen, closeModal]);

  const validateForm = useCallback(() => {
    const errors = {};
    if (!formData.providerId.trim()) errors.providerId = 'Provider ID is required.';
    if (!formData.name.trim()) errors.name = 'Provider name is required.';
    if (!formData.npi.trim()) {
      errors.npi = 'NPI is required.';
    } else if (!/^\d{10}$/.test(formData.npi.replace(/\D/g, ''))) {
      errors.npi = 'NPI must be 10 digits.';
    }
    if (!formData.contractId.trim()) errors.contractId = 'Contract ID is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      const payload = {
        providerId: formData.providerId.trim(),
        name: formData.name.trim(),
        npi: formData.npi.trim(),
        specialty: formData.specialty,
        contractId: formData.contractId.trim(),
        networkStatus: formData.networkStatus,
        contractStatus: formData.contractStatus,
      };

      let result;
      if (editingProvider) {
        result = update('providers', editingProvider.id, payload);
      } else {
        result = create('providers', payload);
      }

      if (!result.success) {
        setFormErrors({ form: result.error || 'Failed to save provider.' });
        return;
      }

      setProviders(getAll('providers'));
      closeModal();
      setToast(editingProvider ? 'Provider updated successfully.' : 'Provider added successfully.');
      announceToScreenReader(editingProvider ? 'Provider updated successfully.' : 'Provider added successfully.');
      setTimeout(() => setToast(null), 4000);
    },
    [formData, editingProvider, validateForm, closeModal]
  );

  const handleDelete = useCallback(
    (provider) => {
      if (!window.confirm(`Delete provider "${provider.name}"? This action cannot be undone.`)) return;
      const result = remove('providers', provider.id);
      if (!result.success) {
        setToast('Failed to delete provider.');
        setTimeout(() => setToast(null), 4000);
        return;
      }
      setProviders(getAll('providers'));
      setToast('Provider deleted successfully.');
      announceToScreenReader('Provider deleted successfully.');
      setTimeout(() => setToast(null), 4000);
    },
    []
  );

  const handleFieldChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }, [formErrors]);

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-card bg-surface h-12 animate-pulse ring-1 ring-border relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface-2 to-surface animate-shimmer" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-card bg-surface p-8 ring-1 ring-border text-center">
        <svg className="w-12 h-12 mx-auto text-danger" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <p className="mt-4 text-text-muted">{error}</p>
        <button
          type="button"
          onClick={loadProviders}
          className="mt-4 inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search providers..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none min-w-[200px]"
            aria-label="Search providers"
          />
          <select
            value={specialtyFilter}
            onChange={(e) => { setSpecialtyFilter(e.target.value); setPage(1); }}
            className="rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
            aria-label="Filter by specialty"
          >
            <option value="">All Specialties</option>
            {SPECIALTIES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={networkFilter}
            onChange={(e) => { setNetworkFilter(e.target.value); setPage(1); }}
            className="rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
            aria-label="Filter by network status"
          >
            <option value="">All Networks</option>
            {NETWORK_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Provider
        </button>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="rounded-card bg-surface p-12 ring-1 ring-border text-center">
          <svg className="w-12 h-12 mx-auto text-text-muted" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          <p className="mt-4 text-text-muted">No providers found matching your filters.</p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-4 inline-flex items-center justify-center rounded-btn bg-accent text-accent-fg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
          >
            Add First Provider
          </button>
        </div>
      )}

      {/* Table */}
      {filtered.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-card ring-1 ring-border">
            <table className="w-full text-sm" aria-label="Provider network table">
              <thead>
                <tr className="bg-surface text-left">
                  <th className="px-4 py-3 font-medium text-text-muted">Provider ID</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Name</th>
                  <th className="px-4 py-3 font-medium text-text-muted">NPI</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Specialty</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Contract</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Network</th>
                  <th className="px-4 py-3 font-medium text-text-muted">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((provider) => (
                  <tr key={provider.id} className="bg-white hover:bg-surface transition-colors duration-150">
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{provider.providerId}</td>
                    <td className="px-4 py-3 font-medium text-text">{provider.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{maskNPI(provider.npi)}</td>
                    <td className="px-4 py-3 text-text">{provider.specialty}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        provider.contractStatus === 'Active' ? 'bg-accent-fg text-success' :
                        provider.contractStatus === 'Pending' ? 'bg-warning/10 text-warning' :
                        'bg-surface-2 text-text-muted'
                      }`}>
                        {provider.contractStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        provider.networkStatus === 'In-Network' ? 'bg-accent-fg text-success' : 'bg-danger/10 text-danger'
                      }`}>
                        {provider.networkStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(provider)}
                          className="inline-flex items-center justify-center rounded-btn px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text hover:bg-surface ring-1 ring-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 transition-colors cursor-pointer"
                          aria-label={`Edit ${provider.name}`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(provider)}
                          className="inline-flex items-center justify-center rounded-btn px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/10 ring-1 ring-danger/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 transition-colors cursor-pointer"
                          aria-label={`Delete ${provider.name}`}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="flex items-center justify-between" aria-label="Provider table pagination">
              <p className="text-sm text-text-muted">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center justify-center rounded-btn px-3 py-1.5 text-sm font-medium ring-1 ring-border bg-surface text-text hover:bg-surface-2 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 transition-colors cursor-pointer"
                  aria-label="Previous page"
                >
                  Previous
                </button>
                <span className="text-sm text-text-muted px-2">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center justify-center rounded-btn px-3 py-1.5 text-sm font-medium ring-1 ring-border bg-surface text-text hover:bg-surface-2 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 transition-colors cursor-pointer"
                  aria-label="Next page"
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <div
            ref={modalRef}
            className="rounded-card bg-white shadow-2xl ring-1 ring-border p-6 md:p-8 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 id={titleId} className="font-display text-xl font-semibold text-text">
              {editingProvider ? 'Edit Provider' : 'Add Provider'}
            </h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {formErrors.form && (
                <div className="rounded-btn bg-danger/10 text-danger text-sm p-3 flex items-center gap-2" role="alert">
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                  {formErrors.form}
                </div>
              )}

              <div>
                <label htmlFor="prov-providerId" className="block text-sm font-medium text-text mb-1.5">Provider ID</label>
                <input
                  id="prov-providerId"
                  type="text"
                  value={formData.providerId}
                  onChange={(e) => handleFieldChange('providerId', e.target.value)}
                  className={`w-full rounded-btn bg-surface ring-1 px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none ${formErrors.providerId ? 'ring-danger' : 'ring-border'}`}
                  aria-invalid={!!formErrors.providerId}
                  aria-describedby={formErrors.providerId ? 'prov-providerId-err' : undefined}
                />
                {formErrors.providerId && <p id="prov-providerId-err" className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.providerId}</p>}
              </div>

              <div>
                <label htmlFor="prov-name" className="block text-sm font-medium text-text mb-1.5">Provider Name</label>
                <input
                  id="prov-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  className={`w-full rounded-btn bg-surface ring-1 px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none ${formErrors.name ? 'ring-danger' : 'ring-border'}`}
                  aria-invalid={!!formErrors.name}
                  aria-describedby={formErrors.name ? 'prov-name-err' : undefined}
                />
                {formErrors.name && <p id="prov-name-err" className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.name}</p>}
              </div>

              <div>
                <label htmlFor="prov-npi" className="block text-sm font-medium text-text mb-1.5">NPI (10-digit)</label>
                <input
                  id="prov-npi"
                  type="text"
                  value={formData.npi}
                  onChange={(e) => handleFieldChange('npi', e.target.value)}
                  maxLength={10}
                  className={`w-full rounded-btn bg-surface ring-1 px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none ${formErrors.npi ? 'ring-danger' : 'ring-border'}`}
                  aria-invalid={!!formErrors.npi}
                  aria-describedby={formErrors.npi ? 'prov-npi-err' : undefined}
                />
                {formErrors.npi && <p id="prov-npi-err" className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.npi}</p>}
              </div>

              <div>
                <label htmlFor="prov-specialty" className="block text-sm font-medium text-text mb-1.5">Specialty</label>
                <select
                  id="prov-specialty"
                  value={formData.specialty}
                  onChange={(e) => handleFieldChange('specialty', e.target.value)}
                  className="w-full rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
                >
                  {SPECIALTIES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prov-contractId" className="block text-sm font-medium text-text mb-1.5">Contract ID</label>
                <input
                  id="prov-contractId"
                  type="text"
                  value={formData.contractId}
                  onChange={(e) => handleFieldChange('contractId', e.target.value)}
                  className={`w-full rounded-btn bg-surface ring-1 px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none ${formErrors.contractId ? 'ring-danger' : 'ring-border'}`}
                  aria-invalid={!!formErrors.contractId}
                  aria-describedby={formErrors.contractId ? 'prov-contractId-err' : undefined}
                />
                {formErrors.contractId && <p id="prov-contractId-err" className="mt-1 text-sm text-danger flex items-center gap-1" role="alert"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>{formErrors.contractId}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prov-network" className="block text-sm font-medium text-text mb-1.5">Network Status</label>
                  <select
                    id="prov-network"
                    value={formData.networkStatus}
                    onChange={(e) => handleFieldChange('networkStatus', e.target.value)}
                    className="w-full rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
                  >
                    {NETWORK_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prov-contractStatus" className="block text-sm font-medium text-text mb-1.5">Contract Status</label>
                  <select
                    id="prov-contractStatus"
                    value={formData.contractStatus}
                    onChange={(e) => handleFieldChange('contractStatus', e.target.value)}
                    className="w-full rounded-btn bg-surface ring-1 ring-border px-4 py-2.5 text-sm text-text focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex items-center justify-center rounded-btn ring-1 ring-border bg-surface text-text px-5 py-2.5 text-sm font-medium hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-btn bg-text text-bg px-5 py-2.5 text-sm font-medium hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 transition-[transform,opacity] duration-150 motion-reduce:transition-none cursor-pointer"
                >
                  {editingProvider ? 'Save Changes' : 'Add Provider'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 bg-text text-bg px-4 py-3 rounded-btn shadow-lg ring-1 ring-text/10 flex items-center gap-3 z-50 animate-toast-in"
          aria-live="polite"
        >
          <svg className="w-5 h-5 text-accent shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm">{toast}</span>
        </div>
      )}
    </div>
  );
}
