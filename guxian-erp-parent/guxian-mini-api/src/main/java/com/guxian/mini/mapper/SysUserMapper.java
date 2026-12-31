package com.guxian.mini.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.guxian.mini.entity.SysUser;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface SysUserMapper extends BaseMapper<SysUser> {

    /** 查询用户的角色编码（worker/admin/prod_manager...），用于签发带角色的 token */
    @Select("SELECT r.role_code FROM sys_user_role ur JOIN sys_role r ON r.id = ur.role_id "
            + "WHERE ur.user_id = #{userId} AND r.del_flag = 0")
    List<String> selectRoleCodes(@Param("userId") Long userId);
}
