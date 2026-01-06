import React, { useState } from 'react';
import { PaymentMethod, PaymentType, ReceiptData } from '../types';
import { Upload, Save, User, CreditCard, Package, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

interface ReceiptFormProps {
    data: ReceiptData;
    onChange: (data: ReceiptData) => void;
    onLogoUpload: (file: File) => void;
    logoPreview: string | null;
    onSave: () => void;
    isSaving?: boolean;
}

interface SectionProps {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

const CollapsibleSection: React.FC<SectionProps> = ({ title, icon, children, defaultOpen = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="border border-slate-200 rounded-xl overflow-hidden">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    {icon}
                    {title}
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>
            {isOpen && (
                <div className="p-4 bg-white">
                    {children}
                </div>
            )}
        </div>
    );
};

const ReceiptForm: React.FC<ReceiptFormProps> = ({ data, onChange, onLogoUpload, logoPreview, onSave, isSaving = false }) => {
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const numericFields = ['amount', 'installmentNumber', 'totalInstallments', 'totalFinancedAmount', 'balanceRemaining'];
        onChange({
            ...data,
            [name]: numericFields.includes(name) ? parseFloat(value) || 0 : value,
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onLogoUpload(e.target.files[0]);
        }
    };

    const inputClass = "block w-full rounded-lg border-slate-200 bg-slate-50 focus:bg-white focus:border-alif-500 focus:ring-alif-500 sm:text-sm transition-all shadow-sm py-2.5 px-3";
    const labelClass = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

    return (
        <div className="space-y-4">

            {/* Receipt Info */}
            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                    <label className={labelClass}>Receipt No.</label>
                    <input
                        type="text"
                        name="receiptNumber"
                        value={data.receiptNumber}
                        onChange={handleInputChange}
                        className={`${inputClass} font-mono bg-white border-alif-200 text-alif-700`}
                    />
                </div>
                <div className="col-span-1">
                    <label className={labelClass}>Date</label>
                    <input
                        type="date"
                        name="date"
                        value={data.date}
                        onChange={handleInputChange}
                        className={inputClass}
                    />
                </div>
            </div>

            {/* Customer Details Section */}
            <CollapsibleSection
                title="Customer Details"
                icon={<User className="w-4 h-4 text-alif-500" />}
                defaultOpen={true}
            >
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className={labelClass}>Customer Name *</label>
                        <input
                            type="text"
                            name="customerName"
                            value={data.customerName}
                            onChange={handleInputChange}
                            placeholder="Full Name"
                            className={inputClass}
                        />
                    </div>
                    <div className="col-span-1">
                        <label className={labelClass}>CNIC Number</label>
                        <input
                            type="text"
                            name="customerCNIC"
                            value={data.customerCNIC || ''}
                            onChange={handleInputChange}
                            placeholder="00000-0000000-0"
                            className={inputClass}
                        />
                    </div>
                    <div className="col-span-1">
                        <label className={labelClass}>Phone Number</label>
                        <input
                            type="tel"
                            name="customerPhone"
                            value={data.customerPhone || ''}
                            onChange={handleInputChange}
                            placeholder="03XX-XXXXXXX"
                            className={inputClass}
                        />
                    </div>
                    <div className="col-span-2">
                        <label className={labelClass}>Address</label>
                        <input
                            type="text"
                            name="customerAddress"
                            value={data.customerAddress || ''}
                            onChange={handleInputChange}
                            placeholder="Complete Address"
                            className={inputClass}
                        />
                    </div>
                </div>
            </CollapsibleSection>

            {/* Product/Asset Details Section */}
            <CollapsibleSection
                title="Product / Asset Details"
                icon={<Package className="w-4 h-4 text-alif-500" />}
                defaultOpen={false}
            >
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className={labelClass}>Product Description</label>
                        <input
                            type="text"
                            name="productDescription"
                            value={data.productDescription || ''}
                            onChange={handleInputChange}
                            placeholder="e.g., Mobile Phone, Laptop, Motorcycle"
                            className={inputClass}
                        />
                    </div>
                    <div className="col-span-2">
                        <label className={labelClass}>Asset Model / Details</label>
                        <input
                            type="text"
                            name="assetModel"
                            value={data.assetModel || ''}
                            onChange={handleInputChange}
                            placeholder="e.g., iPhone 15 Pro Max 256GB"
                            className={inputClass}
                        />
                    </div>
                </div>
            </CollapsibleSection>

            {/* Payment Details Section */}
            <CollapsibleSection
                title="Payment Details"
                icon={<CreditCard className="w-4 h-4 text-alif-500" />}
                defaultOpen={true}
            >
                <div className="grid grid-cols-2 gap-4">
                    {/* Amount */}
                    <div className="col-span-2">
                        <label className={labelClass}>Amount Received (PKR) *</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="text-slate-500 font-bold">Rs.</span>
                            </div>
                            <input
                                type="number"
                                name="amount"
                                value={data.amount}
                                onChange={handleInputChange}
                                className={`${inputClass} pl-10 text-lg font-bold text-slate-800`}
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    {/* Total Finance & Balance */}
                    <div className="col-span-1">
                        <label className={labelClass}>Total Financed Amount</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="text-slate-400 text-xs">Rs.</span>
                            </div>
                            <input
                                type="number"
                                name="totalFinancedAmount"
                                value={data.totalFinancedAmount || ''}
                                onChange={handleInputChange}
                                className={`${inputClass} pl-8`}
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                    <div className="col-span-1">
                        <label className={labelClass}>Balance Remaining</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="text-slate-400 text-xs">Rs.</span>
                            </div>
                            <input
                                type="number"
                                name="balanceRemaining"
                                value={data.balanceRemaining || ''}
                                onChange={handleInputChange}
                                className={`${inputClass} pl-8`}
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    {/* Payment Type & Method */}
                    <div className="col-span-1">
                        <label className={labelClass}>Payment Type</label>
                        <select
                            name="paymentType"
                            value={data.paymentType}
                            onChange={handleInputChange}
                            className={inputClass}
                        >
                            {Object.values(PaymentType).map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-span-1">
                        <label className={labelClass}>Payment Method</label>
                        <select
                            name="paymentMethod"
                            value={data.paymentMethod}
                            onChange={handleInputChange}
                            className={inputClass}
                        >
                            {Object.values(PaymentMethod).map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>

                    {/* Bank & Transaction Reference */}
                    <div className="col-span-1">
                        <label className={labelClass}>Bank Reference</label>
                        <input
                            type="text"
                            name="bankReference"
                            value={data.bankReference || ''}
                            onChange={handleInputChange}
                            placeholder="Bank Ref #"
                            className={inputClass}
                        />
                    </div>
                    <div className="col-span-1">
                        <label className={labelClass}>Transaction ID</label>
                        <input
                            type="text"
                            name="transactionId"
                            value={data.transactionId || ''}
                            onChange={handleInputChange}
                            placeholder="TXN-XXXXX"
                            className={inputClass}
                        />
                    </div>
                </div>

                {/* Installment Section */}
                {data.paymentType === PaymentType.INSTALLMENT && (
                    <div className="bg-alif-50/50 p-4 rounded-xl border border-alif-100 grid grid-cols-3 gap-4 mt-4 animate-in fade-in slide-in-from-top-1">
                        <div>
                            <label className="text-xs text-alif-700 font-medium mb-1 block">Installment No.</label>
                            <input
                                type="number"
                                name="installmentNumber"
                                min="1"
                                value={data.installmentNumber || ''}
                                onChange={handleInputChange}
                                className="block w-full rounded-md border-alif-200 focus:border-alif-500 focus:ring-alif-500 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-alif-700 font-medium mb-1 block">Total Installments</label>
                            <input
                                type="number"
                                name="totalInstallments"
                                min="1"
                                value={data.totalInstallments || ''}
                                onChange={handleInputChange}
                                className="block w-full rounded-md border-alif-200 focus:border-alif-500 focus:ring-alif-500 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-alif-700 font-medium mb-1 block">Due Date</label>
                            <input
                                type="date"
                                name="installmentDueDate"
                                value={data.installmentDueDate || ''}
                                onChange={handleInputChange}
                                className="block w-full rounded-md border-alif-200 focus:border-alif-500 focus:ring-alif-500 text-sm"
                            />
                        </div>
                    </div>
                )}
            </CollapsibleSection>

            {/* Description */}
            <div>
                <label className={labelClass}>Description / Notes</label>
                <textarea
                    name="description"
                    rows={2}
                    value={data.description}
                    onChange={handleInputChange}
                    className={inputClass}
                    placeholder="Additional notes or remarks..."
                />
            </div>

            {/* Footer Info */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className={labelClass}>Received By</label>
                    <input
                        type="text"
                        name="receivedBy"
                        value={data.receivedBy}
                        onChange={handleInputChange}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label className={labelClass}>Company Logo</label>
                    <div className="relative">
                        <input type="file" className="hidden" id="logo-upload" accept="image/*" onChange={handleFileChange} />
                        <label htmlFor="logo-upload" className="cursor-pointer flex items-center justify-center w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:bg-white py-2.5 transition-colors">
                            {logoPreview ? (
                                <img src={logoPreview} className="h-6 object-contain" alt="Logo" />
                            ) : (
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                    <Upload className="w-3 h-3" /> Upload
                                </span>
                            )}
                        </label>
                    </div>
                </div>
            </div>

            {/* Action Button */}
            <div className="pt-2">
                <button
                    onClick={onSave}
                    disabled={isSaving}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 shadow-lg shadow-slate-200 transition-all active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isSaving ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                    ) : (
                        <><Save className="w-4 h-4" /> Save Record</>
                    )}
                </button>
            </div>
        </div>
    );
};

export default ReceiptForm;