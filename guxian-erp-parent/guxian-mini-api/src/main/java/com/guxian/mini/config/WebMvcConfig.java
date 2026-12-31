package com.guxian.mini.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Autowired
    private AuthInterceptor authInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/mini/**")
                .excludePathPatterns(
                        "/mini/auth/login",
                        "/mini/auth/wxLogin",
                        "/error"
                );
    }

    /**
     * 手机网页版（H5）可能部署在其它域名/端口，或由工人在「网络设置」里直连电脑IP，
     * 需要允许跨域调用 /mini/** 接口（鉴权走 Authorization 头，不依赖 Cookie）。
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .maxAge(3600);
    }
}
