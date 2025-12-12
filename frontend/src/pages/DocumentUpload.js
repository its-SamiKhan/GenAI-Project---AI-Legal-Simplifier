import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  X,
  Loader
} from 'lucide-react';
import { documentsAPI } from '../services/api';
import toast from 'react-hot-toast';

const UploadContainer = styled.div`
  min-height: 100vh;
  padding: ${props => props.theme.spacing['2xl']} 0;
`;

const UploadContent = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 0 ${props => props.theme.spacing.md};
`;

const UploadHeader = styled.div`
  text-align: center;
  margin-bottom: ${props => props.theme.spacing['2xl']};
`;

const UploadTitle = styled.h1`
  font-size: ${props => props.theme.typography.fontSize['3xl']};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const UploadSubtitle = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.typography.fontSize.lg};
`;

const UploadCard = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border: 2px dashed ${props => props.isDragActive ? props.theme.colors.primary : props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.xl};
  padding: ${props => props.theme.spacing['2xl']};
  text-align: center;
  transition: all 0.2s ease;
  cursor: pointer;
  position: relative;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.primary}05;
  }
`;

const UploadIcon = styled.div`
  width: 80px;
  height: 80px;
  background: ${props => props.theme.colors.primary}20;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto ${props => props.theme.spacing.lg};
  color: ${props => props.theme.colors.primary};
`;

const UploadText = styled.div`
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const UploadTitleText = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.xl};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const UploadDescription = styled.p`
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.typography.fontSize.base};
`;

const FileInput = styled.input`
  display: none;
`;

const BrowseButton = styled.button`
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  font-size: ${props => props.theme.typography.fontSize.base};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryHover};
    transform: translateY(-1px);
  }
`;

const FileInfo = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  margin-top: ${props => props.theme.spacing.lg};
`;

const FileItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${props => props.theme.spacing.md};
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: ${props => props.theme.spacing.md};

  &:last-child {
    margin-bottom: 0;
  }
`;

const FileDetails = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.md};
`;

const FileIcon = styled.div`
  width: 40px;
  height: 40px;
  background: ${props => props.theme.colors.primary}20;
  border-radius: ${props => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;

const FileName = styled.div`
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  color: ${props => props.theme.colors.text};
`;

const FileSize = styled.div`
  font-size: ${props => props.theme.typography.fontSize.sm};
  color: ${props => props.theme.colors.textSecondary};
`;

const FileStatus = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  font-size: ${props => props.theme.typography.fontSize.sm};
  font-weight: ${props => props.theme.typography.fontWeight.medium};

  &.success {
    color: ${props => props.theme.colors.success};
  }

  &.error {
    color: ${props => props.theme.colors.error};
  }

  &.processing {
    color: ${props => props.theme.colors.warning};
  }
`;

const RemoveButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.textMuted};
  cursor: pointer;
  padding: ${props => props.theme.spacing.xs};
  border-radius: ${props => props.theme.borderRadius.sm};
  transition: all 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.error};
    background: ${props => props.theme.colors.error}10;
  }
`;

const DocumentTypeSection = styled.div`
  margin-top: ${props => props.theme.spacing['2xl']};
`;

const SectionTitle = styled.h3`
  font-size: ${props => props.theme.typography.fontSize.xl};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const DocumentTypeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${props => props.theme.spacing.md};
`;

const DocumentTypeCard = styled.button`
  background: ${props => props.theme.colors.surface};
  border: 2px solid ${props => props.isSelected ? props.theme.colors.primary : props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.lg};
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.primary}05;
  }
`;

const DocumentTypeName = styled.div`
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const DocumentTypeDescription = styled.div`
  font-size: ${props => props.theme.typography.fontSize.sm};
  color: ${props => props.theme.colors.textSecondary};
`;

const ProcessButton = styled.button`
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.md} ${props => props.theme.spacing.xl};
  font-size: ${props => props.theme.typography.fontSize.base};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  margin-top: ${props => props.theme.spacing.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${props => props.theme.spacing.sm};

  &:hover:not(:disabled) {
    background: ${props => props.theme.colors.primaryHover};
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const DocumentUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const documentTypes = [
    { id: 'contract', name: 'Contract', description: 'Service agreements, employment contracts, etc.' },
    { id: 'rental_agreement', name: 'Rental Agreement', description: 'Lease agreements, rental contracts' },
    { id: 'loan_contract', name: 'Loan Contract', description: 'Personal loans, mortgages, credit agreements' },
    { id: 'terms_of_service', name: 'Terms of Service', description: 'Website terms, app terms, user agreements' },
    { id: 'privacy_policy', name: 'Privacy Policy', description: 'Data protection, privacy statements' },
    { id: 'other', name: 'Other', description: 'Any other legal document' }
  ];

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  const removeFile = () => {
    setSelectedFile(null);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleProcessDocument = async () => {
    if (!selectedFile || !selectedDocumentType) {
      toast.error('Please select a file and document type');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await documentsAPI.upload(selectedFile, selectedDocumentType);
      toast.success('Document processed successfully!');
      navigate(`/document/${response.data.documentId}`);
    } catch (error) {
      console.error('Error processing document:', error);
      toast.error('Failed to process document. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <UploadContainer>
      <UploadContent>
        <UploadHeader>
          <UploadTitle>Upload Legal Document</UploadTitle>
          <UploadSubtitle>
            Upload your legal document to get AI-powered analysis, summaries, and insights
          </UploadSubtitle>
        </UploadHeader>

        <UploadCard
          {...getRootProps()}
          isDragActive={isDragActive}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <FileInput {...getInputProps()} />
          <UploadIcon>
            <Upload size={40} />
          </UploadIcon>
          <UploadText>
            <UploadTitleText>
              {isDragActive ? 'Drop your document here' : 'Drag & drop your document'}
            </UploadTitleText>
            <UploadDescription>
              or click to browse files (PDF, DOCX up to 10MB)
            </UploadDescription>
          </UploadText>
          <BrowseButton>Browse Files</BrowseButton>
        </UploadCard>

        {selectedFile && (
          <FileInfo>
            <FileItem>
              <FileDetails>
                <FileIcon>
                  <FileText size={20} />
                </FileIcon>
                <div>
                  <FileName>{selectedFile.name}</FileName>
                  <FileSize>{formatFileSize(selectedFile.size)}</FileSize>
                </div>
              </FileDetails>
              <RemoveButton onClick={removeFile}>
                <X size={16} />
              </RemoveButton>
            </FileItem>
          </FileInfo>
        )}

        <DocumentTypeSection>
          <SectionTitle>Select Document Type</SectionTitle>
          <DocumentTypeGrid>
            {documentTypes.map((type) => (
              <DocumentTypeCard
                key={type.id}
                isSelected={selectedDocumentType === type.id}
                onClick={() => setSelectedDocumentType(type.id)}
              >
                <DocumentTypeName>{type.name}</DocumentTypeName>
                <DocumentTypeDescription>{type.description}</DocumentTypeDescription>
              </DocumentTypeCard>
            ))}
          </DocumentTypeGrid>
        </DocumentTypeSection>

        <ProcessButton
          onClick={handleProcessDocument}
          disabled={!selectedFile || !selectedDocumentType || isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader size={20} className="animate-spin" />
              Processing Document...
            </>
          ) : (
            'Process Document'
          )}
        </ProcessButton>
      </UploadContent>
    </UploadContainer>
  );
};

export default DocumentUpload;
