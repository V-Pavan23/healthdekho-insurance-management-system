package com.healthdekho;
import org.springframework.context.annotation.*; import org.springframework.security.config.annotation.web.builders.HttpSecurity; import org.springframework.security.web.SecurityFilterChain; import org.springframework.security.core.userdetails.*; import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder; import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.security.config.http.SessionCreationPolicy;
@Configuration class SecurityConfig {
 @Bean PasswordEncoder encoder(){return new BCryptPasswordEncoder();}
 @Bean UserDetailsService users(Customers customers){return email->customers.findByEmail(email).filter(c->"ACTIVE".equals(c.status)).map(c->User.withUsername(c.email).password(c.passwordHash).roles("CUSTOMER").build()).orElseThrow(()->new UsernameNotFoundException("Invalid credentials"));}
 @Bean SecurityFilterChain security(HttpSecurity http)throws Exception{return http.csrf(c->c.disable()).sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).authorizeHttpRequests(a->a.anyRequest().authenticated()).httpBasic(b->{}).build();}
}
