import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  FileText, 
  MessageCircle, 
  AlertTriangle, 
  CheckCircle,
  ArrowLeft,
  Download,
  Share2,
  Globe
} from 'lucide-react';
import { documentsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const DocumentViewContainer = styled.div`
  min-height: 100vh;
  padding: ${props => props.theme.spacing['2xl']} 0;
`;

const DocumentContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${props => props.theme.spacing.md};
`;

const BackButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  color: ${props => props.theme.colors.primary};
  text-decoration: none;
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  margin-bottom: ${props => props.theme.spacing.lg};
  transition: color 0.2s ease;

  &:hover {
    color: ${props => props.theme.colors.primaryHover};
  }
`;

const DocumentHeader = styled.div`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.xl};
  margin-bottom: ${props => props.theme.spacing['2xl']};
`;

const DocumentTitle = styled.h1`
  font-size: ${props => props.theme.typography.fontSize['2xl']};
  font-weight: ${props => props.theme.typography.fontWeight.bold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.md};
`;

const DocumentMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${props => props.theme.spacing.lg};
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.typography.fontSize.sm};
`;

const DocumentActions = styled.div`
  display: flex;
  gap: ${props => props.theme.spacing.md};
  flex-wrap: wrap;
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  background: ${props => props.theme.colors.primary};
  color: white;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  font-size: ${props => props.theme.typography.fontSize.sm};
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.theme.colors.primaryHover};
    transform: translateY(-1px);
  }

  &.secondary {
    background: transparent;
    color: ${props => props.theme.colors.primary};
    border: 1px solid ${props => props.theme.colors.primary};

    &:hover {
      background: ${props => props.theme.colors.primary};
      color: white;
    }
  }
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${props => props.theme.spacing['2xl']};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ContentSection = styled(motion.div)`
  background: ${props => props.theme.colors.surface};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: ${props => props.theme.spacing.xl};
`;

const SectionTitle = styled.h2`
  font-size: ${props => props.theme.typography.fontSize.xl};
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
  margin-bottom: ${props => props.theme.spacing.lg};
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
`;

const SectionIcon = styled.div`
  width: 32px;
  height: 32px;
  background: ${props => props.theme.colors.primary}20;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;

const SummaryText = styled.div`
  color: ${props => props.theme.colors.text};
  line-height: 1.6;
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const KeyPointsList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const KeyPointItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: ${props => props.theme.spacing.sm};
  margin-bottom: ${props => props.theme.spacing.md};
  color: ${props => props.theme.colors.text};

  &:last-child {
    margin-bottom: 0;
  }
`;

const KeyPointIcon = styled.div`
  width: 20px;
  height: 20px;
  background: ${props => props.theme.colors.success}20;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.success};
  flex-shrink: 0;
  margin-top: 2px;
`;

const RiskLevel = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  padding: ${props => props.theme.spacing.sm} ${props => props.theme.spacing.md};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: ${props => props.theme.typography.fontSize.sm};
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  margin-bottom: ${props => props.theme.spacing.lg};

  &.low {
    background: ${props => props.theme.colors.success}20;
    color: ${props => props.theme.colors.success};
  }

  &.medium {
    background: ${props => props.theme.colors.warning}20;
    color: ${props => props.theme.colors.warning};
  }

  &.high {
    background: ${props => props.theme.colors.error}20;
    color: ${props => props.theme.colors.error};
  }
`;

const RiskList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${props => props.theme.spacing.md};
`;

const RiskItem = styled.div`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.md};
`;

const RiskHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${props => props.theme.spacing.sm};
`;

const RiskType = styled.div`
  font-weight: ${props => props.theme.typography.fontWeight.semibold};
  color: ${props => props.theme.colors.text};
`;

const RiskSeverity = styled.div`
  padding: ${props => props.theme.spacing.xs} ${props => props.theme.spacing.sm};
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: ${props => props.theme.typography.fontSize.xs};
  font-weight: ${props => props.theme.typography.fontWeight.medium};

  &.low {
    background: ${props => props.theme.colors.success}20;
    color: ${props => props.theme.colors.success};
  }

  &.medium {
    background: ${props => props.theme.colors.warning}20;
    color: ${props => props.theme.colors.warning};
  }

  &.high {
    background: ${props => props.theme.colors.error}20;
    color: ${props => props.theme.colors.error};
  }
`;

const RiskDescription = styled.div`
  color: ${props => props.theme.colors.textSecondary};
  font-size: ${props => props.theme.typography.fontSize.sm};
  line-height: 1.5;
`;

const LanguageSelector = styled.div`
  display: flex;
  align-items: center;
  gap: ${props => props.theme.spacing.sm};
  margin-bottom: ${props => props.theme.spacing.lg};
`;

const LanguageLabel = styled.label`
  font-size: ${props => props.theme.typography.fontSize.sm};
  font-weight: ${props => props.theme.typography.fontWeight.medium};
  color: ${props => props.theme.colors.text};
`;

const LanguageSelect = styled.select`
  background: ${props => props.theme.colors.background};
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: ${props => props.theme.spacing.sm};
  color: ${props => props.theme.colors.text};
  font-size: ${props => props.theme.typography.fontSize.sm};
`;

const DocumentView = () => {
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [summary, setSummary] = useState(null);
  const [risks, setRisks] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  useEffect(() => {
    loadDocument();
  }, [id]);

  useEffect(() => {
    if (document) {
      loadSummary();
      loadRisks();
    }
  }, [document, selectedLanguage]);

  const loadDocument = async () => {
    try {
      const response = await documentsAPI.getDocument(id);
      setDocument(response.data);
    } catch (error) {
      console.error('Error loading document:', error);
      toast.error('Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      const response = await documentsAPI.getSummary(id, selectedLanguage);
      setSummary(response.data);
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const loadRisks = async () => {
    try {
      const response = await documentsAPI.getRisks(id, selectedLanguage);
      setRisks(response.data);
    } catch (error) {
      console.error('Error loading risks:', error);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel?.toLowerCase()) {
      case 'low': return 'low';
      case 'medium': return 'medium';
      case 'high': return 'high';
      default: return 'low';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return <LoadingSpinner text="Loading document..." />;
  }

  if (!document) {
    return (
      <DocumentViewContainer>
        <DocumentContent>
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2>Document not found</h2>
            <p>The document you're looking for doesn't exist or you don't have access to it.</p>
            <BackButton to="/dashboard">
              <ArrowLeft size={16} />
              Back to Dashboard
            </BackButton>
          </div>
        </DocumentContent>
      </DocumentViewContainer>
    );
  }

  return (
    <DocumentViewContainer>
      <DocumentContent>
        <BackButton to="/dashboard">
          <ArrowLeft size={16} />
          Back to Dashboard
        </BackButton>

        <DocumentHeader>
          <DocumentTitle>{document.fileName}</DocumentTitle>
          <DocumentMeta>
            <MetaItem>
              <FileText size={16} />
              {document.documentType}
            </MetaItem>
            <MetaItem>
              <Globe size={16} />
              {formatFileSize(document.fileSize)}
            </MetaItem>
            <MetaItem>
              <CheckCircle size={16} />
              {formatDate(document.uploadTime)}
            </MetaItem>
          </DocumentMeta>
          <DocumentActions>
            <ActionButton as={Link} to={`/chat?document=${id}`}>
              <MessageCircle size={16} />
              Ask Questions
            </ActionButton>
            <ActionButton className="secondary">
              <Download size={16} />
              Download
            </ActionButton>
            <ActionButton className="secondary">
              <Share2 size={16} />
              Share
            </ActionButton>
          </DocumentActions>
        </DocumentHeader>

        <LanguageSelector>
          <LanguageLabel htmlFor="language">Language:</LanguageLabel>
          <LanguageSelect
            id="language"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
            <option value="it">Italian</option>
            <option value="pt">Portuguese</option>
            <option value="ru">Russian</option>
            <option value="ja">Japanese</option>
            <option value="ko">Korean</option>
            <option value="zh">Chinese</option>
          </LanguageSelect>
        </LanguageSelector>

        <ContentGrid>
          <ContentSection
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <SectionTitle>
              <SectionIcon>
                <FileText size={16} />
              </SectionIcon>
              Document Summary
            </SectionTitle>
            
            {summary && (
              <>
                <SummaryText>{summary.summary}</SummaryText>
                <KeyPointsList>
                  {summary.keyPoints.map((point, index) => (
                    <KeyPointItem key={index}>
                      <KeyPointIcon>
                        <CheckCircle size={12} />
                      </KeyPointIcon>
                      {point}
                    </KeyPointItem>
                  ))}
                </KeyPointsList>
              </>
            )}
          </ContentSection>

          <ContentSection
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <SectionTitle>
              <SectionIcon>
                <AlertTriangle size={16} />
              </SectionIcon>
              Risk Analysis
            </SectionTitle>
            
            {risks && (
              <>
                <RiskLevel className={getRiskColor(risks.overallRiskLevel)}>
                  <AlertTriangle size={16} />
                  Overall Risk: {risks.overallRiskLevel}
                </RiskLevel>
                
                <RiskList>
                  {risks.risks.map((risk, index) => (
                    <RiskItem key={index}>
                      <RiskHeader>
                        <RiskType>{risk.type}</RiskType>
                        <RiskSeverity className={getRiskColor(risk.severity)}>
                          {risk.severity}
                        </RiskSeverity>
                      </RiskHeader>
                      <RiskDescription>{risk.description}</RiskDescription>
                    </RiskItem>
                  ))}
                </RiskList>
              </>
            )}
          </ContentSection>
        </ContentGrid>
      </DocumentContent>
    </DocumentViewContainer>
  );
};

export default DocumentView;
