import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Upload,
  X,
  Send,
  Paperclip,
  Microscope,
  FlaskConical,
  Factory,
  AlertCircle,
} from 'lucide-react';
import { useFundStore } from '@/store/useFundStore';
import { cn, generateId, formatAmount } from '@/lib/utils';
import type {
  InvestmentDirection,
  SupportingFile,
  FundApplication,
} from '../../../shared/types';

const ENTERPRISE_NAME = '天航智能装备有限公司';

const STEPS = [
  '基本信息',
  '投资方向',
  '额度与用途',
  '佐证材料',
  '确认提交',
] as const;

interface FormData {
  enterpriseName: string;
  applicant: string;
  contactPhone: string;
  directions: InvestmentDirection[];
  requestedAmount: number;
  usageDescription: string;
  supportingFiles: SupportingFile[];
}

const DIRECTION_OPTIONS: {
  label: InvestmentDirection;
  desc: string;
  icon: typeof Microscope;
}[] = [
  {
    label: '检测能力建设',
    desc: '建设专业检测实验室、购置检测设备、提升产品质量检测能力',
    icon: Microscope,
  },
  {
    label: '关键技术攻关',
    desc: '核心技术研发、专利申请、技术成果转化与产业化',
    icon: FlaskConical,
  },
  {
    label: '产线扩建',
    desc: '生产厂房扩建、新增生产线、智能化设备升级改造',
    icon: Factory,
  },
];

const SAMPLE_FILES = [
  { name: '营业执照.pdf', size: 245000, type: 'application/pdf' },
  { name: '资质证书.pdf', size: 189000, type: 'application/pdf' },
  { name: '技术方案.docx', size: 512000, type: 'application/docx' },
  { name: '财务报表.xlsx', size: 128000, type: 'application/xlsx' },
  { name: '项目可行性报告.pdf', size: 890000, type: 'application/pdf' },
];

export default function Apply() {
  const navigate = useNavigate();
  const { createApplication, loading } = useFundStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    enterpriseName: ENTERPRISE_NAME,
    applicant: '',
    contactPhone: '',
    directions: [],
    requestedAmount: 0,
    usageDescription: '',
    supportingFiles: [],
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleDirection = (dir: InvestmentDirection) => {
    setFormData((prev) => ({
      ...prev,
      directions: prev.directions.includes(dir)
        ? prev.directions.filter((d) => d !== dir)
        : [...prev.directions, dir],
    }));
  };

  const handleUploadFiles = () => {
    const count = 2 + Math.floor(Math.random() * 2);
    const shuffled = [...SAMPLE_FILES].sort(() => Math.random() - 0.5).slice(0, count);
    const now = new Date().toISOString();
    const newFiles: SupportingFile[] = shuffled.map((f) => ({
      id: generateId('FILE'),
      name: f.name,
      size: f.size,
      type: f.type,
      uploadedAt: now,
    }));
    setFormData((prev) => ({
      ...prev,
      supportingFiles: [...prev.supportingFiles, ...newFiles],
    }));
    showToast(`已添加 ${count} 个文件`);
  };

  const removeFile = (fileId: string) => {
    setFormData((prev) => ({
      ...prev,
      supportingFiles: prev.supportingFiles.filter((f) => f.id !== fileId),
    }));
  };

  const canGoNext = () => {
    switch (currentStep) {
      case 0:
        return formData.applicant.trim() && formData.contactPhone.trim();
      case 1:
        return formData.directions.length > 0;
      case 2:
        return (
          formData.requestedAmount > 0 &&
          formData.usageDescription.length >= 50
        );
      case 3:
        return formData.supportingFiles.length > 0;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!canGoNext()) {
      const messages = [
        '请填写申请人姓名和联系电话',
        '请至少选择一个投资方向',
        '请填写申请额度和用途说明（至少50字）',
        '请上传至少一份佐证材料',
      ];
      showToast(messages[currentStep]);
      return;
    }
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const applicationData: Partial<FundApplication> = {
      enterpriseName: formData.enterpriseName,
      applicant: formData.applicant,
      contactPhone: formData.contactPhone,
      directions: formData.directions,
      requestedAmount: formData.requestedAmount * 10000,
      usageDescription: formData.usageDescription,
      supportingFiles: formData.supportingFiles,
    };

    const result = await createApplication(applicationData);
    if (result) {
      showToast('申请提交成功！');
      setTimeout(() => navigate('/enterprise/applications'), 1200);
    } else {
      showToast('提交失败，请重试');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 bg-gray-900 text-white rounded-lg shadow-xl animate-fade-in">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">新建扶持申请</h1>
        <p className="text-sm text-gray-500 mt-1">
          填写下方表单提交产业扶持基金申请，提交后将进入审核流程
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((step, idx) => {
            const isActive = idx === currentStep;
            const isDone = idx < currentStep;
            return (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all',
                      isActive &&
                        'bg-accent text-primary-900 shadow-[0_0_0_4px_rgba(217,119,6,0.15)]',
                      isDone && !isActive && 'bg-success-500 text-white',
                      !isActive &&
                        !isDone &&
                        'bg-gray-100 text-gray-400',
                    )}
                  >
                    {isDone && !isActive ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span
                    className={cn(
                      'mt-2 text-xs font-medium whitespace-nowrap',
                      isActive
                        ? 'text-gray-900'
                        : isDone
                          ? 'text-success-600'
                          : 'text-gray-400',
                    )}
                  >
                    {step}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="flex-1 h-0.5 mx-3 mb-5">
                    <div
                      className={cn(
                        'h-full transition-all',
                        idx < currentStep
                          ? 'bg-success-400'
                          : 'bg-gray-200',
                      )}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="min-h-[400px]">
          {currentStep === 0 && (
            <div className="max-w-xl space-y-5">
              <h2 className="text-lg font-bold text-gray-900 mb-1">
                基本信息
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                请确认企业信息并填写联系人信息
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  企业名称
                </label>
                <input
                  type="text"
                  value={formData.enterpriseName}
                  disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  申请人姓名 <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.applicant}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, applicant: e.target.value }))
                  }
                  placeholder="请输入申请人姓名"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  联系电话 <span className="text-danger-500">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, contactPhone: e.target.value }))
                  }
                  placeholder="请输入联系电话"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all"
                />
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">
                投资方向
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                请选择申请资金的投资方向（可多选）
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {DIRECTION_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = formData.directions.includes(opt.label);
                  return (
                    <button
                      key={opt.label}
                      onClick={() => toggleDirection(opt.label)}
                      className={cn(
                        'p-5 rounded-xl border-2 text-left transition-all',
                        selected
                          ? 'border-accent bg-amber-50/50 shadow-[0_0_0_1px_rgba(217,119,6,0.2)]'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50',
                      )}
                    >
                      <div
                        className={cn(
                          'w-11 h-11 rounded-lg flex items-center justify-center mb-3',
                          selected
                            ? 'bg-accent text-primary-900'
                            : 'bg-gray-100 text-gray-600',
                        )}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <div
                        className={cn(
                          'font-bold mb-1.5',
                          selected ? 'text-amber-800' : 'text-gray-900',
                        )}
                      >
                        {opt.label}
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {opt.desc}
                      </p>
                      {selected && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-accent font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          <span>已选择</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="max-w-xl space-y-5">
              <h2 className="text-lg font-bold text-gray-900 mb-1">
                额度与用途
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                请填写申请金额和具体资金用途说明
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  申请额度（万元） <span className="text-danger-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.requestedAmount || ''}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        requestedAmount: Number(e.target.value) || 0,
                      }))
                    }
                    placeholder="请输入申请金额（万元）"
                    className="w-full px-4 py-2.5 pr-24 rounded-lg border border-gray-300 focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                    万元
                  </span>
                </div>
                {formData.requestedAmount > 0 && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <span>折合人民币：</span>
                    <span className="font-bold text-amber-700">
                      {formatAmount(formData.requestedAmount * 10000)}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  具体用途说明 <span className="text-danger-500">*</span>
                </label>
                <textarea
                  rows={6}
                  value={formData.usageDescription}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      usageDescription: e.target.value,
                    }))
                  }
                  placeholder="请详细说明资金的具体用途，包括设备购置、研发投入、人员费用等（至少50字）"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all resize-none"
                />
                <div className="mt-1.5 flex items-center justify-between">
                  <span
                    className={cn(
                      'text-xs flex items-center gap-1',
                      formData.usageDescription.length >= 50
                        ? 'text-success-600'
                        : 'text-gray-400',
                    )}
                  >
                    {formData.usageDescription.length < 50 && (
                      <AlertCircle className="w-3.5 h-3.5" />
                    )}
                    {formData.usageDescription.length >= 50 ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>字数已达标</span>
                      </>
                    ) : (
                      <span>至少需要 50 字，当前 {formData.usageDescription.length} 字</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">
                佐证材料
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                请上传营业执照、资质证书、技术方案等支撑材料
              </p>

              <button
                onClick={handleUploadFiles}
                className="w-full mb-5 p-8 rounded-xl border-2 border-dashed border-gray-300 hover:border-accent hover:bg-amber-50/30 transition-all flex flex-col items-center justify-center gap-3 group"
              >
                <div className="w-12 h-12 rounded-full bg-gray-100 group-hover:bg-accent/20 flex items-center justify-center transition-colors">
                  <Upload className="w-6 h-6 text-gray-500 group-hover:text-accent" />
                </div>
                <div className="text-center">
                  <div className="text-sm font-semibold text-gray-800 mb-0.5">
                    点击上传文件
                  </div>
                  <div className="text-xs text-gray-400">
                    支持 PDF、Word、Excel 等格式，单文件不超过 20MB
                  </div>
                </div>
              </button>

              {formData.supportingFiles.length > 0 && (
                <div className="space-y-2">
                  {formData.supportingFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200"
                    >
                      <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <Paperclip className="w-4.5 h-4.5 text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-800 truncate">
                          {file.name}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          {formatFileSize(file.size)}
                        </div>
                      </div>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="w-8 h-8 rounded-lg hover:bg-danger-50 flex items-center justify-center text-gray-400 hover:text-danger-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <div className="md:col-span-3 space-y-4">
                <h2 className="text-lg font-bold text-gray-900 mb-1">
                  信息摘要
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  请确认以下填写信息无误后提交
                </p>

                <div className="bg-gray-50 rounded-xl p-5 space-y-4 border border-gray-200">
                  <div>
                    <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">
                      基本信息
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-gray-500 text-xs">企业名称</div>
                        <div className="font-semibold text-gray-900 mt-0.5">
                          {formData.enterpriseName}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500 text-xs">申请人</div>
                        <div className="font-semibold text-gray-900 mt-0.5">
                          {formData.applicant}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500 text-xs">联系电话</div>
                        <div className="font-semibold text-gray-900 mt-0.5">
                          {formData.contactPhone}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">
                      投资方向
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.directions.map((d) => (
                        <span
                          key={d}
                          className="px-2.5 py-1 text-xs font-medium bg-amber-100 text-amber-800 rounded-full"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wider">
                      资金信息
                    </div>
                    <div className="text-sm mt-2">
                      <div className="text-gray-500 text-xs">申请额度</div>
                      <div className="text-xl font-bold text-amber-700 mt-0.5">
                        {formatAmount(formData.requestedAmount * 10000)}
                      </div>
                    </div>
                    <div className="text-sm mt-3">
                      <div className="text-gray-500 text-xs">用途说明</div>
                      <div className="mt-1 p-3 bg-white rounded-lg border border-gray-200 text-gray-700 text-xs leading-relaxed whitespace-pre-wrap">
                        {formData.usageDescription}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wider">
                      佐证材料 ({formData.supportingFiles.length})
                    </div>
                    <div className="space-y-1.5">
                      {formData.supportingFiles.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-center gap-2 text-xs"
                        >
                          <Paperclip className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-gray-700">{f.name}</span>
                          <span className="text-gray-400">
                            ({formatFileSize(f.size)})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="sticky top-6 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-5 border-2 border-accent/40">
                  <h3 className="font-bold text-amber-900 mb-3">提交确认</h3>
                  <div className="space-y-3 text-sm text-amber-900/80">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <span>以上信息真实准确，如有虚假愿承担相应责任</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <span>同意遵守园区产业扶持基金管理办法</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <span>提交后将进入初审流程，可在"我的申请"查看进度</span>
                    </div>
                  </div>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full mt-5 flex items-center justify-center gap-2 px-5 py-3 bg-accent hover:bg-amber-600 disabled:bg-amber-300 text-primary-900 font-bold rounded-lg shadow-lg transition-all active:scale-[0.98]"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-primary-900/30 border-t-primary-900 rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4.5 h-4.5" />
                        <span>提交申请</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {currentStep < STEPS.length - 1 && (
          <div className="mt-8 flex items-center justify-between pt-6 border-t border-gray-100">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all',
                currentStep === 0
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-gray-600 hover:bg-gray-100',
              )}
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              <span>上一步</span>
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary-700 hover:bg-primary-800 text-white font-semibold rounded-lg transition-all active:scale-[0.98]"
            >
              <span>下一步</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'w-4 h-4 rounded-full border-2 flex items-center justify-center border-current',
        className,
      )}
    >
      <div className="w-2 h-2 rounded-full bg-current" />
    </div>
  );
}
