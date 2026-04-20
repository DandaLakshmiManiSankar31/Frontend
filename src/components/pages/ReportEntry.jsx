import React, { useState } from 'react';
import { Button, Row, Col, Tabs, Input, Select } from 'antd';
import { 
  ArrowLeftOutlined,
  BellOutlined,
  SettingOutlined,
  InfoCircleOutlined,
  HistoryOutlined,
  WarningOutlined,
  FilterOutlined
} from '@ant-design/icons';
import styled from 'styled-components';

const { TabPane } = Tabs;
const { Option } = Select;

const PageContainer = styled.div`
  background: #f5f5f5;
  min-height: 100vh;
  padding: 0;
`;

const TopBar = styled.div`
  background: white;
  padding: 16px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e8e8e8;
`;

const NavSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const NavButton = styled(Button)`
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  height: 38px;
  padding: 0 20px;
  font-size: 14px;
`;

const PageCounter = styled.span`
  color: #8c8c8c;
  font-size: 14px;
`;

const IconButton = styled.div`
  cursor: pointer;
  font-size: 22px;
  color: #595959;
  
  &:hover {
    color: #1890ff;
  }
`;

const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const Avatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 16px;
`;

const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const UserName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #262626;
`;

const UserRole = styled.div`
  font-size: 12px;
  color: #8c8c8c;
`;

const PatientCard = styled.div`
  background: white;
  margin: 24px 32px;
  padding: 24px 32px;
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
`;

const PatientDetailsHeader = styled.div`
  font-size: 13px;
  color: #8c8c8c;
  margin-bottom: 16px;
  font-weight: 500;
`;

const PatientHeader = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 24px;
`;

const PatientAvatar = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: 600;
  flex-shrink: 0;
`;

const PatientInfoGrid = styled.div`
  display: flex;
  gap: 32px;
  flex: 1;
  flex-wrap: wrap;
`;

const InfoBlock = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 140px;
`;

const InfoLabel = styled.div`
  font-size: 11px;
  color: #8c8c8c;
  margin-bottom: 4px;
  font-weight: 400;
`;

const InfoValue = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #262626;
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
`;

const ActionButton = styled(Button)`
  border-radius: 6px;
  height: 36px;
  
  &.danger {
    color: #ff4d4f;
    border-color: #ff4d4f;
    
    &:hover {
      color: #fff;
      background: #ff4d4f;
      border-color: #ff4d4f;
    }
  }
`;

const SampleStatusSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const StatusLabel = styled.span`
  font-weight: 500;
  color: #262626;
`;

const StatusBadge = styled.span`
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  
  &.blue {
    background: #e6f7ff;
    color: #1890ff;
  }
  
  &.purple {
    background: #f9f0ff;
    color: #722ed1;
  }
  
  &.orange {
    background: #fff7e6;
    color: #fa8c16;
  }
  
  &.red {
    background: #fff1f0;
    color: #f5222d;
  }
`;

const ContentArea = styled.div`
  padding: 0 32px 32px 32px;
`;

const SectionTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 24px;
`;

const TabsWrapper = styled.div`
  background: white;
  border-radius: 8px 8px 0 0;
  padding: 0;
  
  .ant-tabs {
    margin-bottom: 0;
  }
  
  .ant-tabs-nav {
    padding: 0 32px;
    margin-bottom: 0;
  }
  
  .ant-tabs-tab {
    padding: 16px 0;
    margin-right: 40px;
    font-size: 14px;
    color: #8c8c8c;
  }
  
  .ant-tabs-tab-active {
    .ant-tabs-tab-btn {
      color: #262626;
      font-weight: 500;
    }
  }
  
  .ant-tabs-ink-bar {
    background: #262626;
    height: 3px;
  }
`;

const TestSection = styled.div`
  background: white;
  border-top: 1px solid #f0f0f0;
`;

const TestHeader = styled.div`
  padding: 20px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TestTitleSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const TestName = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin: 0;
`;

const TestBadge = styled.span`
  padding: 4px 12px;
  background: #f0f0f0;
  border-radius: 4px;
  font-size: 13px;
  color: #595959;
  font-weight: 500;
`;

const FilterSection = styled.div`
  display: flex;
  gap: 12px;
`;

const TestInfoBar = styled.div`
  padding: 16px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f0f0f0;
  background: white;
`;

const TestDetails = styled.div`
  display: flex;
  gap: 20px;
  align-items: center;
`;

const TestType = styled.span`
  font-weight: 600;
  color: #262626;
  border-bottom: 2px solid #262626;
  padding-bottom: 4px;
  font-size: 14px;
`;

const TestSubInfo = styled.span`
  color: #8c8c8c;
  font-size: 14px;
`;

const HistoId = styled.span`
  font-size: 14px;
  color: #595959;
`;

const SectionCard = styled.div`
  background: white;
  border-radius: 8px;
  padding: 32px;
  margin-top: 24px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
`;

const SectionHeading = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 24px;
`;

const ReportEntry = () => {
  const [activeTab, setActiveTab] = useState('histopathology');

  return (
    <PageContainer>
      {/* Top Navigation Bar */}
      <TopBar>
        <NavButton icon={<ArrowLeftOutlined />}>Back</NavButton>
        
        <NavSection>
          <NavButton icon={<ArrowLeftOutlined />}>Previous Patient</NavButton>
          <PageCounter>2 of 25</PageCounter>
          <NavButton>Next Patient <span style={{ marginLeft: 4 }}>→</span></NavButton>
        </NavSection>

        <NavSection>
          <IconButton>
            <BellOutlined />
          </IconButton>
          <IconButton>
            <SettingOutlined />
          </IconButton>
          <UserProfile>
            <Avatar>M</Avatar>
            <UserInfo>
              <UserName>Masab Furkan</UserName>
              <UserRole>Mon, 25 Year</UserRole>
            </UserInfo>
          </UserProfile>
        </NavSection>
      </TopBar>

      {/* Patient Details Card */}
      <PatientCard>
        <PatientDetailsHeader>Patient Details</PatientDetailsHeader>
        
        <PatientHeader>
          <PatientAvatar>M</PatientAvatar>
          <PatientInfoGrid>
            <InfoBlock>
              <InfoLabel>Patient Name</InfoLabel>
              <InfoValue>Mukesh Kumar Sharma</InfoValue>
            </InfoBlock>
            <InfoBlock>
              <InfoLabel>Age | Gender</InfoLabel>
              <InfoValue>35 | Male</InfoValue>
            </InfoBlock>
            <InfoBlock>
              <InfoLabel>Patient ID</InfoLabel>
              <InfoValue>78549876530248</InfoValue>
            </InfoBlock>
            <InfoBlock>
              <InfoLabel>Date of Birth</InfoLabel>
              <InfoValue>12 March 1985</InfoValue>
            </InfoBlock>
            <InfoBlock>
              <InfoLabel>Referred Doctor</InfoLabel>
              <InfoValue>
                Dr. Krishna Gupta <InfoCircleOutlined style={{ fontSize: 12 }} />
              </InfoValue>
            </InfoBlock>
            <InfoBlock>
              <InfoLabel>Date & Time of Received sample</InfoLabel>
              <InfoValue>📅 07/04/2025</InfoValue>
              <InfoValue style={{ fontSize: 12, marginTop: 2 }}>🕐 07:00 AM</InfoValue>
            </InfoBlock>
            <InfoBlock>
              <InfoLabel>Report Status</InfoLabel>
              <InfoValue>Interim</InfoValue>
            </InfoBlock>
          </PatientInfoGrid>
        </PatientHeader>

        <ActionButtons>
          <ActionButton icon={<InfoCircleOutlined />}>
            Patient Clinical Info
          </ActionButton>
          <ActionButton icon={<HistoryOutlined />}>
            Histo History
          </ActionButton>
          <ActionButton className="danger" icon={<WarningOutlined />}>
            Unusual Precautions
          </ActionButton>
        </ActionButtons>

        <SampleStatusSection>
          <StatusLabel>Sample Status Details:</StatusLabel>
          <StatusBadge className="blue">Biopsy - 5</StatusBadge>
          <StatusBadge className="purple">Adenopsia</StatusBadge>
          <StatusBadge className="orange">Urine</StatusBadge>
          <StatusBadge className="red">Cytopathology</StatusBadge>
        </SampleStatusSection>
      </PatientCard>

      {/* Main Content Area */}
      <ContentArea>
        <SectionTitle>Fill Observed Value of individual test</SectionTitle>

        {/* Tabs */}
        <TabsWrapper>
          <Tabs activeKey={activeTab} onChange={setActiveTab}>
            <TabPane tab="Routine" key="routine" />
            <TabPane tab="Culture & Sensitivity" key="culture" />
            <TabPane tab="Cytology" key="cytology" />
            <TabPane tab="Histopathology" key="histopathology" />
          </Tabs>
        </TabsWrapper>

        {/* Test Section */}
        <TestSection>
          <TestHeader>
            <TestTitleSection>
              <TestName>HISTOPATHOLOGY</TestName>
              <TestBadge>02 - Test</TestBadge>
            </TestTitleSection>
            <FilterSection>
              <div>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>Sub-Department</div>
                <Select 
                  placeholder="Search Here"
                  suffixIcon={<FilterOutlined />}
                  style={{ width: 200 }}
                  size="large"
                />
              </div>
              <div>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>Status</div>
                <Select 
                  placeholder="Search Here"
                  suffixIcon={<FilterOutlined />}
                  style={{ width: 200 }}
                  size="large"
                />
              </div>
            </FilterSection>
          </TestHeader>

          <TestInfoBar>
            <TestDetails>
              <TestType>Biopsy - Medium</TestType>
              <TestSubInfo>IHC - Any 4 markers</TestSubInfo>
            </TestDetails>
            <HistoId>Histo ID: TH2504000001</HistoId>
          </TestInfoBar>
        </TestSection>

        {/* Sample Information Section */}
        <SectionCard>
          <SectionHeading>1. Sample Information</SectionHeading>
          
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8, color: '#595959' }}>
              Specimen
            </div>
            <div style={{ 
              padding: '12px 16px', 
              background: '#fafafa', 
              borderRadius: 6,
              color: '#8c8c8c',
              fontSize: 14
            }}>
              Specimen Auto-populated from AD
            </div>
          </div>

          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col span={8}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  Sample Site (For Indexing)
                </label>
              </div>
              <Select 
                placeholder="Select" 
                style={{ width: '100%' }}
                size="large"
              />
            </Col>
            <Col span={8}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  Procedure
                </label>
              </div>
              <Select 
                placeholder="Select" 
                style={{ width: '100%' }}
                size="large"
              />
            </Col>
            <Col span={6}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  Laterality
                </label>
              </div>
              <Select 
                placeholder="Select" 
                style={{ width: '100%' }}
                size="large"
              />
            </Col>
            <Col span={2}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  No. of Containers
                </label>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Button size="small" style={{ width: 32, height: 32 }}>-</Button>
                <Input 
                  value="1" 
                  style={{ width: 50, textAlign: 'center' }}
                  size="large"
                />
                <Button size="small" style={{ width: 32, height: 32 }}>+</Button>
              </div>
            </Col>
          </Row>

          <Button 
            icon={<span style={{ marginRight: 8 }}>+</span>}
            style={{ marginBottom: 20, borderStyle: 'dashed' }}
          >
            Add sample site
          </Button>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8, color: '#595959', display: 'flex', alignItems: 'center', gap: 4 }}>
              Clinical Findings <InfoCircleOutlined style={{ fontSize: 12 }} />
            </div>
            <Input.TextArea 
              placeholder="Enter"
              rows={3}
              style={{ borderRadius: 6 }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              type="primary" 
              style={{ 
                background: '#00bcd4', 
                borderColor: '#00bcd4',
                borderRadius: 6,
                height: 40,
                paddingLeft: 32,
                paddingRight: 32
              }}
            >
              Save
            </Button>
          </div>
        </SectionCard>

        {/* 2. Gross Appearance Section */}
        <SectionCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <SectionHeading style={{ marginBottom: 0 }}>2. Gross Appearance</SectionHeading>
            <Select defaultValue="sampleSite" style={{ width: 200 }}>
              <Option value="sampleSite">Sample Site</Option>
            </Select>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                Macroscopy Findings
              </label>
              <Button type="link" style={{ padding: 0 }}>Insert Template</Button>
            </div>
            <div style={{ 
              border: '1px solid #d9d9d9', 
              borderRadius: 6,
              minHeight: 200,
              padding: 12,
              background: 'white'
            }}>
              <div style={{ 
                borderBottom: '1px solid #f0f0f0',
                paddingBottom: 8,
                marginBottom: 8,
                display: 'flex',
                gap: 8
              }}>
                <Button size="small" icon={<span>↶</span>} />
                <Button size="small" icon={<span>↷</span>} />
                <Button size="small" icon={<span>B</span>} />
                <Button size="small" icon={<span>I</span>} />
                <Button size="small" icon={<span>U</span>} />
                <Button size="small" icon={<span>S</span>} />
                <Button size="small" icon={<span>≡</span>} />
                <Button size="small" icon={<span>≣</span>} />
                <Button size="small" icon={<span>⊟</span>} />
                <Button size="small" icon={<span>⊞</span>} />
                <Button size="small" icon={<span>⊡</span>} />
                <Button size="small" icon={<span>⊠</span>} />
                <Button size="small" icon={<span>🔗</span>} />
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <Select defaultValue="normal" size="small" style={{ width: 100 }}>
                  <Option value="normal">Normal</Option>
                </Select>
                <Select defaultValue="12pt" size="small" style={{ width: 80 }}>
                  <Option value="12pt">12pt</Option>
                </Select>
                <Button size="small">T</Button>
                <Button size="small" icon={<span>🎨</span>} />
                <Button size="small" icon={<span>🎤</span>} />
              </div>
              <div style={{ color: '#8c8c8c', fontSize: 14 }}>
                Enter the Macroscopy Findings or enter by selecting the template
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              type="primary" 
              style={{ 
                background: '#00bcd4', 
                borderColor: '#00bcd4',
                borderRadius: 6,
                height: 40,
                paddingLeft: 32,
                paddingRight: 32
              }}
            >
              Save
            </Button>
          </div>
        </SectionCard>

        {/* 3. Microscopy Section */}
        <SectionCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <SectionHeading style={{ marginBottom: 0 }}>3. Microscopy</SectionHeading>
            <Select defaultValue="sampleSite" style={{ width: 200 }}>
              <Option value="sampleSite">Sample Site</Option>
            </Select>
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                Microscopy Findings
              </label>
              <Button type="link" style={{ padding: 0 }}>Insert Template</Button>
            </div>
            <div style={{ 
              border: '1px solid #d9d9d9', 
              borderRadius: 6,
              minHeight: 200,
              padding: 12,
              background: 'white'
            }}>
              <div style={{ 
                borderBottom: '1px solid #f0f0f0',
                paddingBottom: 8,
                marginBottom: 8,
                display: 'flex',
                gap: 8
              }}>
                <Button size="small" icon={<span>↶</span>} />
                <Button size="small" icon={<span>↷</span>} />
                <Button size="small" icon={<span>B</span>} />
                <Button size="small" icon={<span>I</span>} />
                <Button size="small" icon={<span>U</span>} />
                <Button size="small" icon={<span>S</span>} />
                <Button size="small" icon={<span>≡</span>} />
                <Button size="small" icon={<span>≣</span>} />
                <Button size="small" icon={<span>⊟</span>} />
                <Button size="small" icon={<span>⊞</span>} />
                <Button size="small" icon={<span>⊡</span>} />
                <Button size="small" icon={<span>⊠</span>} />
                <Button size="small" icon={<span>🔗</span>} />
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <Select defaultValue="normal" size="small" style={{ width: 100 }}>
                  <Option value="normal">Normal</Option>
                </Select>
                <Select defaultValue="12pt" size="small" style={{ width: 80 }}>
                  <Option value="12pt">12pt</Option>
                </Select>
                <Button size="small">T</Button>
                <Button size="small" icon={<span>🎨</span>} />
                <Button size="small" icon={<span>🎤</span>} />
              </div>
              <div style={{ color: '#8c8c8c', fontSize: 14 }}>
                Enter the Microscopy Findings or enter by selecting the template
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              type="primary" 
              style={{ 
                background: '#00bcd4', 
                borderColor: '#00bcd4',
                borderRadius: 6,
                height: 40,
                paddingLeft: 32,
                paddingRight: 32
              }}
            >
              Save
            </Button>
          </div>
        </SectionCard>

        {/* 4. For Indexing Section */}
        <SectionCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <SectionHeading style={{ marginBottom: 0 }}>4. For Indexing</SectionHeading>
            <Select defaultValue="sampleSite" style={{ width: 200 }}>
              <Option value="sampleSite">Sample Site</Option>
            </Select>
          </div>

          <div style={{ 
            background: '#fff7e6', 
            border: '1px solid #ffd591',
            borderRadius: 6,
            padding: 12,
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            <WarningOutlined style={{ color: '#fa8c16' }} />
            <span style={{ color: '#ad6800', fontSize: 13 }}>
              Disclaimer: This section will not be included in the final report, only for internal use.
            </span>
          </div>

          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col span={6}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  Diagnosis Category
                </label>
              </div>
              <Select placeholder="Select" style={{ width: '100%' }} size="large" />
            </Col>
            <Col span={6}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  Histologic Type
                </label>
              </div>
              <Select placeholder="Select" style={{ width: '100%' }} size="large" />
            </Col>
            <Col span={6}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  Histologic Grade
                </label>
              </div>
              <Select placeholder="Select" style={{ width: '100%' }} size="large" />
            </Col>
            <Col span={6}>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#595959' }}>
                  pTNM Staging
                </label>
              </div>
              <Select placeholder="Select" style={{ width: '100%' }} size="large" />
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              type="primary" 
              style={{ 
                background: '#00bcd4', 
                borderColor: '#00bcd4',
                borderRadius: 6,
                height: 40,
                paddingLeft: 32,
                paddingRight: 32
              }}
            >
              Save
            </Button>
          </div>
        </SectionCard>

        {/* 5. Comments Section */}
        <SectionCard>
          <SectionHeading>5. Comments</SectionHeading>
          <Input.TextArea 
            placeholder="Enter"
            rows={3}
            style={{ borderRadius: 6, marginBottom: 20 }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              type="primary" 
              style={{ 
                background: '#00bcd4', 
                borderColor: '#00bcd4',
                borderRadius: 6,
                height: 40,
                paddingLeft: 32,
                paddingRight: 32
              }}
            >
              Save
            </Button>
          </div>
        </SectionCard>

        {/* 6. Upload Image Section */}
        <SectionCard>
          <SectionHeading>6. Upload Image</SectionHeading>
          <div style={{
            border: '2px dashed #d9d9d9',
            borderRadius: 8,
            padding: 60,
            textAlign: 'center',
            background: '#fafafa'
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📁</div>
            <div style={{ color: '#595959', fontSize: 14 }}>
              Drag & Drop or <span style={{ color: '#1890ff', cursor: 'pointer' }}>Browse</span> file on your computer
            </div>
          </div>
        </SectionCard>

        {/* 7. Second Opinion Section */}
        <SectionCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <SectionHeading style={{ marginBottom: 0 }}>7. Do you want a Second Opinion?</SectionHeading>
            <Button 
              type="primary" 
              style={{ 
                background: '#52c41a',
                borderColor: '#52c41a',
                borderRadius: 20,
                height: 28,
                fontSize: 12
              }}
            >
              ON
            </Button>
          </div>
        </SectionCard>

        {/* Final Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
          <Button 
            style={{ 
              background: '#52c41a',
              borderColor: '#52c41a',
              color: 'white',
              borderRadius: 6,
              height: 40,
              paddingLeft: 32,
              paddingRight: 32,
              fontWeight: 500
            }}
          >
            Approve
          </Button>
          <Button 
            style={{ 
              background: '#fa8c16',
              borderColor: '#fa8c16',
              color: 'white',
              borderRadius: 6,
              height: 40,
              paddingLeft: 32,
              paddingRight: 32,
              fontWeight: 500
            }}
          >
            Interim
          </Button>
        </div>
      </ContentArea>
    </PageContainer>
  );
};

export default ReportEntry;
