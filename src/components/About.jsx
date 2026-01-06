import React from 'react';

const About = () => {
    return (
        <section id="about">
            <div className="container">
                <div className="text-center mb-4">
                    <div className="about-title mb-1">About This Project</div>
                    <p className="about-subtitle mb-0">
                        TravelFund was designed and developed by a group of frontend enthusiasts who love{' '}
                        <span className="text-light">clean UI</span>, <span className="text-light">smart logic</span> and <span
                            className="text-light">travel with friends</span>.
                    </p>
                </div>

                <div className="row g-3">
                    {/* Member 1 */}
                    <div className="col-md-6">
                        <div className="member-card h-100">
                            <div className="member-role mb-1">Student</div>
                            <div className="member-name mb-1">Farwa Batool</div>
                            <p className="member-desc mb-2">
                                Responsible for overall UI/UX, screen layouts and implementing the AI-inspired digital theme
                                using Bootstrap and custom
                                CSS and Implemet JS functionalities.
                            </p>
                            <span className="member-tag">Frontend • HTML • CSS • BootStrap • JavaScript</span>
                        </div>
                    </div>

                    {/* Member 2 */}
                    <div className="col-md-6">
                        <div className="member-card h-100">
                            <div className="member-role mb-1">Student</div>
                            <div className="member-name mb-1">Subham Tehseen</div>
                            <p className="member-desc mb-2">
                                Responsible for overall UI/UX, screen layouts and implementing the AI-inspired digital theme
                                using Bootstrap
                                and custom
                                CSS and Implemet JS functionalities.
                            </p>
                            <span className="member-tag">Frontend • HTML • CSS • BootStrap • JavaScript</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
