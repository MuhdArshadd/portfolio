import React from 'react';
import { SkillBadge } from '../../components/skills/SkillBadge.jsx';
import { beyondsoftExperience } from '../../data/index.js';
import './ExperiencesView.css';
import '../index.css';

export const ExperiencesView = () => {
    return (
        <div className="experiences-container animate-view">
            
            {/* Header Section */}
            <div className="exp-header-comment">
                <span style={{ color: 'var(--mint)' }}>// experiences.json - professional experience, activities & recognition</span>
            </div>
            
            <h1 className="exp-title">Experiences</h1>

            {/* Split Layout Container */}
            <div className="split-layout">
                
                {/* ========================================== */}
                {/* LEFT COLUMN: PROFESSIONAL CAREER           */}
                {/* ========================================== */}
                <div className="timeline-column">
                    <h2 className="column-heading">
                        <span style={{ color: '#4fc1ff' }}>//</span> PROFESSIONAL
                    </h2>
                    
                    <div className="timeline-container">
                        <div className="timeline-item">
                            <div className="timeline-dot dot-blue active"></div>
                            <div className="timeline-date">{beyondsoftExperience.dates}</div>
                            <h3 className="timeline-role">{beyondsoftExperience.role}</h3>
                            <div className="timeline-company">@ {beyondsoftExperience.company} · {beyondsoftExperience.location}</div>
                            <ul className="timeline-achievements">
                                <li>Execute manual functional and system testing of firmware and software across supported configurations and test environments.</li>
                                <li>Identify, reproduce and document software and firmware defects with clear observations and supporting evidence.</li>
                                <li>Retest reported defects to verify fixes and perform regression testing to check existing functionality after changes.</li>
                                <li>Evaluate product compatibility and feature behaviour across supported configurations.</li>
                                <li>Maintain test records and communicate results and defect findings to QA team members and project stakeholders.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Firmware Testing" />
                                <SkillBadge className="tech-badge" name="Functional &amp; System Testing" />
                                <SkillBadge className="tech-badge" name="Regression Testing" />
                                <SkillBadge className="tech-badge" name="Compatibility Testing" />
                            </div>
                        </div>

                        {/* Teleport Internship */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-blue"></div>
                            <div className="timeline-date">Oct 2025 - Apr 2026</div>
                            <h3 className="timeline-role">QA Automation Intern</h3>
                            <div className="timeline-company">@ Teleport Platforms Sdn. Bhd.</div>
                            <ul className="timeline-achievements">
                                <li>Worked across automation, API testing and defect investigation for logistics order-management workflows in QA and UAT environments.</li>
                                <li>Developed 50+ Karate and Cucumber regression tests for order creation, retrieval and assignment workflows.</li>
                                <li>Reduced a repeatable regression run from more than one hour manually to approximately ten minutes.</li>
                                <li>Designed test cases covering expected behaviour, edge cases, test data, preconditions and integrations.</li>
                                <li>Investigated failures through requests, responses, application behaviour and backend logs, then collaborated with developers to verify fixes.</li>
                                <li>Contributed to GCP Cloud Build configuration for repeatable automated execution across QA and UAT.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Karate Framework" />
                                <SkillBadge className="tech-badge" name="Java" />
                                <SkillBadge className="tech-badge" name="Cucumber BDD" />
                                <SkillBadge className="tech-badge" name="Postman" />
                                <SkillBadge className="tech-badge" name="Swagger UI" />
                                <SkillBadge className="tech-badge" name="GCP Cloud Build" />
                                <SkillBadge className="tech-badge" name="Jira" />
                                <SkillBadge className="tech-badge" name="Bitbucket" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ========================================== */}
                {/* RIGHT COLUMN: ACTIVITIES & CURRICULUM      */}
                {/* ========================================== */}
                <div className="timeline-column">
                    <h2 className="column-heading">
                        <span style={{ color: '#c586c0' }}>//</span> ACTIVITIES
                    </h2>

                    <div className="timeline-container">
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple active"></div>
                            <div className="timeline-date">Nov 2026</div>
                            <h3 className="timeline-role">Malaysia Testing Cup 2026 – Malaysia Qualifier</h3>
                            <ul className="timeline-achievements">
                                <li>Ranked 70th out of 351 in Malaysia with a two-person team in a three-hour practical testing challenge.</li>
                                <li>Submitted two of the team's nine defect reports and contributed evidence to two more.</li>
                                <li>Used AI to explore test scenarios and review findings while personally running tests and verifying results.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Exploratory Testing" />
                                <SkillBadge className="tech-badge" name="Defect Reporting" />
                                <SkillBadge className="tech-badge" name="AI-Assisted Testing" />
                            </div>
                        </div>

                        {/* 1. MyMahir TalentLabs */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple"></div>
                            <div className="timeline-date">2026</div>
                            <h3 className="timeline-role">MyMahir TalentLabs — Associate Back-End Development</h3>
                            <div className="timeline-company">@ TalentLabs x MyMahir</div>
                            <ul className="timeline-achievements">
                                <li>Selected for an industry-focused Train-&-Place programme covering backend development, Express.js, algorithms, coding practice, and career readiness to prepare participants for technology roles.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Backend Development" />
                                <SkillBadge className="tech-badge" name="Upskilling" />
                                <SkillBadge className="tech-badge" name="Career Readiness" />
                            </div>
                        </div>

                        {/* 2. Multi-Award Winner (HeartCare) */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple"></div>
                            <div className="timeline-date">2025 - 2026</div>
                            <h3 className="timeline-role">HeartCare Innovation Awards</h3>
                            <div className="timeline-company">@ iDRIVE, InnoGEN & WINSTEM</div>
                            <ul className="timeline-achievements">
                                <li>Secured Gold at iDRIVE 2025, and Silver at both InnoGEN 2026 and WINSTEM 2025 for 'HeartCare', an innovative mobile solution tackling cardiovascular health.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Full-Stack Mobile Development" />
                                <SkillBadge className="tech-badge" name="Innovation" />
                            </div>
                        </div>

                        {/* 3. KYouthXGIFT Distinction */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple"></div>
                            <div className="timeline-date">2025</div>
                            <h3 className="timeline-role">KYouthXGIFT Distinction Graduate (Top 15%)</h3>
                            <div className="timeline-company">@ Khazanah Nasional</div>
                            <ul className="timeline-achievements">
                                <li>Completed an intensive industry-preparation and upskilling initiative, graduating in the top 15% of the cohort with distinction.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Career Prep" />
                                <SkillBadge className="tech-badge" name="Upskilling" />
                            </div>
                        </div>

                        {/* 4. D’FTMK-A-THON Hackathon */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple"></div>
                            <div className="timeline-date">2025</div>
                            <h3 className="timeline-role">UTeM Hackathon | 2nd Place Winner</h3>
                            <div className="timeline-company">@ CODE FOR INNOVATION Hackathon</div>
                            <ul className="timeline-achievements">
                                <li>Competed in a 24-hour C++ hackathon tackling local waste management. Showcased rapid debugging by successfully rebuilding the core solution from scratch in under 12 hours.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="C++" />
                                <SkillBadge className="tech-badge" name="Rapid Problem Solving" />
                            </div>
                        </div>

                        {/* 5. DICRATHON Hackathon */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple"></div>
                            <div className="timeline-date">2024</div>
                            <h3 className="timeline-role">UPSI DICRATHON | 1st Place Winner</h3>
                            <div className="timeline-company">@ Digital Creative Marathon (UPSI)</div>
                            <ul className="timeline-achievements">
                                <li>Contributed to TourEase, a Flutter travel assistant, by integrating backend data and third-party APIs and validating responses with Postman and Python checks.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Mobile Backend Dev" />
                                <SkillBadge className="tech-badge" name="API Integration" />
                            </div>
                        </div>

                        {/* 6. IoT Bootcamp Mentor */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple"></div>
                            <div className="timeline-date">2024</div>
                            <h3 className="timeline-role">UTEM Micro:bit Club | Bronze Award & IoT Mentor</h3>
                            <div className="timeline-company">@ STGEMS x SULAM Bootcamp</div>
                            <ul className="timeline-achievements">
                                <li>Mentored primary students to build an IoT-based automated system using Micro:bit, securing the Bronze Award in the final exhibition phase for technical execution.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="IoT" />
                                <SkillBadge className="tech-badge" name="Leadership" />
                                <SkillBadge className="tech-badge" name="Mentorship" />
                            </div>
                        </div>

                        {/* 7. YBR Scholarship */}
                        <div className="timeline-item">
                            <div className="timeline-dot dot-purple"></div>
                            <div className="timeline-date">2023</div>
                            <h3 className="timeline-role">Scholarship Recipient</h3>
                            <div className="timeline-company">@ Yayasan Bank Rakyat (YBR)</div>
                            <ul className="timeline-achievements">
                                <li>Awarded the bond-free YBR Scholarship in recognition of academic performance and extracurricular involvement.</li>
                            </ul>
                            <div className="timeline-tech">
                                <SkillBadge className="tech-badge" name="Academic Excellence" />
                                <SkillBadge className="tech-badge" name="Scholar" />
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            
            <div style={{ height: '40px' }}></div>
        </div>
    );
};
